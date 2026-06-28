import React, { useState, useEffect } from "react";
import { ShieldAlert } from "lucide-react";
import { Service, Deployment, UserProfile } from "../types";

// Modular Sub-components
import ServiceList from "./control/ServiceList";
import RemoteControlSuite from "./control/RemoteControlSuite";
import DeploymentController from "./control/DeploymentController";
import HeartbeatMonitor from "./control/HeartbeatMonitor";
import SingularityExecutivePanel from "./control/SingularityExecutivePanel";

interface ControlPanelProps {
  services: Service[];
  deployments: Deployment[];
  user: UserProfile | null;
  onServiceControl: (id: string, command: "start" | "stop" | "restart") => void;
  onStartDeployment: (commitMessage: string) => void;
  onRollback: (id: string) => void;
}

export default function ControlPanel({
  services,
  deployments,
  user,
  onServiceControl,
  onStartDeployment,
  onRollback,
}: ControlPanelProps) {
  const [activeDeploymentTab, setActiveDeploymentTab] = useState<
    "deploy" | "history"
  >("deploy");
  const [selectedDeployment, setSelectedDeployment] =
    useState<Deployment | null>(deployments[0] || null);
  const [customCommit, setCustomCommit] = useState("");
  const [isDeploying, setIsDeploying] = useState(false);
  const [terminalCommand, setTerminalCommand] = useState("");
  const [terminalHistory, setTerminalHistory] = useState<string[]>([
    "Singularity Gateway OS SSH Connection Handshake initialized.",
    `Session authenticated with key: RSA SHA256:4f92c10b2a8019`,
    "Ready for remote service instructions...",
  ]);

  // SSH & SFTP Module State
  const [sshTab, setSshTab] = useState<"terminal" | "sftp" | "logs">(
    "terminal",
  );
  const [sftpFileList, setSftpFileList] = useState<any[]>([]);
  const [selectedSftpFile, setSelectedSftpFile] = useState<any | null>(null);
  const [editedSftpContent, setEditedSftpContent] = useState("");
  const [sftpLoading, setSftpLoading] = useState(false);
  const [sshLogs, setSshLogs] = useState<{
    auditLogs: any[];
    systemLogs: string[];
  }>({ auditLogs: [], systemLogs: [] });

  const loadSftpFiles = async () => {
    setSftpLoading(true);
    try {
      const res = await fetch("/api/sftp/list");
      if (res.ok) {
        const data = await res.json();
        setSftpFileList(data.files);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setSftpLoading(false);
    }
  };

  const handleSftpFileClick = async (file: any) => {
    try {
      const res = await fetch(
        `/api/sftp/read?path=${encodeURIComponent(file.path)}`,
      );
      if (res.ok) {
        const data = await res.json();
        setSelectedSftpFile(file);
        setEditedSftpContent(data.content);
      }
    } catch (err) {
      console.error(err);
    }
  };

  const saveSftpFile = async () => {
    if (!selectedSftpFile) return;
    try {
      const res = await fetch("/api/sftp/write", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          path: selectedSftpFile.path,
          content: editedSftpContent,
        }),
      });
      if (res.ok) {
        alert(
          `SFTP Transfer Successful: Recopied file "${selectedSftpFile.name}" onto remote VPS.`,
        );
        loadSftpFiles();
        setSelectedSftpFile(null);
        setEditedSftpContent("");
      }
    } catch (err) {
      console.error(err);
    }
  };

  const loadSshLogs = async () => {
    try {
      const res = await fetch("/api/ssh/logs");
      if (res.ok) {
        const data = await res.json();
        setSshLogs(data);
      }
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    if (sshTab === "sftp") loadSftpFiles();
    else if (sshTab === "logs") loadSshLogs();
  }, [sshTab]);

  const canEdit =
    user &&
    (user.role === "Owner" ||
      user.role === "Superadmin" ||
      user.role === "Admin" ||
      user.role === "Operator");

  const handleServiceClick = (
    id: string,
    serviceName: string,
    command: "start" | "stop" | "restart",
  ) => {
    if (!canEdit) {
      alert(`Unauthorized: Role ${user?.role || "Guest"} lacks permissions.`);
      return;
    }
    if (window.confirm(`Trigger "${command}" for ${serviceName}?`)) {
      onServiceControl(id, command);
      setTerminalHistory((prev) => [
        ...prev,
        `$ client-send: /services/${id}/control { command: "${command}" }`,
        `[vps] process status updated successfully.`,
      ]);
    }
  };

  const submitDeployment = () => {
    if (!user || (user.role !== "Owner" && user.role !== "Superadmin" && user.role !== "Admin")) {
      alert("Unauthorized: Requires Owner/Superadmin/Admin privileges.");
      return;
    }
    setIsDeploying(true);
    setTerminalHistory((prev) => [
      ...prev,
      `$ client-send: /deployments/deploy { commitMessage: "${customCommit}" }`,
      `[esbuild] compiling severe entry server.ts...`,
    ]);
    setTimeout(() => {
      onStartDeployment(customCommit);
      setCustomCommit("");
      setIsDeploying(false);
      setSelectedDeployment(deployments[0]);
    }, 2000);
  };

  const handleTerminalSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!terminalCommand.trim()) return;
    const cmd = terminalCommand.trim();
    if (cmd.toLowerCase() === "clear") {
      setTerminalHistory([]);
      setTerminalCommand("");
      return;
    }
    setTerminalHistory((prev) => [...prev, `vps-terminal:~$ ${cmd}`]);
    setTerminalCommand("");
    try {
      const res = await fetch("/api/ssh/execute", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ command: cmd }),
      });
      if (res.ok) {
        const data = await res.json();
        setTerminalHistory((prev) => [
          ...prev,
          data.success
            ? data.output
            : `❌ ${data.errorType}: ${data.message || data.output}`,
        ]);
      }
    } catch (err) {
      setTerminalHistory((prev) => [...prev, "Connection Exception."]);
    }
  };

  return (
    <div className="space-y-6">
      <SingularityExecutivePanel />
      <div
        className="grid grid-cols-1 lg:grid-cols-3 gap-6"
        id="vps-control-comp"
      >
      <div className="lg:col-span-2 space-y-6">
        <ServiceList
          services={services}
          canEdit={!!canEdit}
          user={user}
          handleServiceClick={handleServiceClick}
        />
        <RemoteControlSuite
          sshTab={sshTab}
          setSshTab={setSshTab}
          terminalHistory={terminalHistory}
          terminalCommand={terminalCommand}
          setTerminalCommand={setTerminalCommand}
          handleTerminalSubmit={handleTerminalSubmit}
          sftpLoading={sftpLoading}
          sftpFileList={sftpFileList}
          loadSftpFiles={loadSftpFiles}
          handleSftpFileClick={handleSftpFileClick}
          selectedSftpFile={selectedSftpFile}
          editedSftpContent={editedSftpContent}
          setEditedSftpContent={setEditedSftpContent}
          saveSftpFile={saveSftpFile}
          sshLogs={sshLogs}
        />
      </div>
      <div className="space-y-6">
        <HeartbeatMonitor services={services} />
        <DeploymentController
          activeDeploymentTab={activeDeploymentTab}
          setActiveDeploymentTab={setActiveDeploymentTab}
          customCommit={customCommit}
          setCustomCommit={setCustomCommit}
          isDeploying={isDeploying}
          submitDeployment={submitDeployment}
          deployments={deployments}
          selectedDeployment={selectedDeployment}
          setSelectedDeployment={setSelectedDeployment}
          onRollback={onRollback}
          setTerminalHistory={setTerminalHistory}
        />
      </div>
    </div>
    </div>
  );
}
