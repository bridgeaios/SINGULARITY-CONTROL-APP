import React, { useState } from "react";
import { Skill, Agent, UserProfile } from "../types";

// Modular Sub-components
import SkillCatalog from "./skills/SkillCatalog";
import SkillRunbook from "./skills/SkillRunbook";
import ProposeSkillModal from "./skills/ProposeSkillModal";

interface SkillsManagementProps {
  skills: Skill[];
  agents: Agent[];
  user: UserProfile | null;
  onCreateSkill: (
    skill: Omit<
      Skill,
      "id" | "version" | "status" | "performanceScore" | "usageCount"
    >,
  ) => void;
  onUpdateSkill: (id: string, updates: Partial<Skill>) => void;
  onDeleteSkill: (id: string) => void;
  onAssignSkill: (agentId: string, skillId: string) => void;
}

export default function SkillsManagement({
  skills,
  agents,
  user,
  onCreateSkill,
  onUpdateSkill,
  onDeleteSkill,
  onAssignSkill,
}: SkillsManagementProps) {
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedSkill, setSelectedSkill] = useState<Skill | null>(
    skills[0] || null,
  );

  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [tags, setTags] = useState("");
  const [owner, setOwner] = useState("");
  const [riskLevel, setRiskLevel] = useState<"low" | "medium" | "high">("low");
  const [assignAgentId, setAssignAgentId] = useState("");

  const canEdit =
    user &&
    (user.role === "Owner" ||
      user.role === "Superadmin" ||
      user.role === "Admin" ||
      user.role === "Developer");

  const getDocumentationMD = (
    skill: Skill,
  ) => `### Unified Swarm Execution Module: ${skill.name}
**Version:** \`${skill.version}\` | **Owner:** \`${skill.owner}\` | **Risk Factor:** \`${skill.riskLevel.toUpperCase()}\`

#### 1. Systemic Objective
${skill.description}
Keywords: ${skill.tags.map((t) => `\`${t}\``).join(", ")}

#### 2. Technical Callbacks
\`\`\`typescript
export async function run${skill.name.replace(/\s+/g, "")}(vpsContext) {
  return SwarmSkillRegistry.dispatch("${skill.id}", vpsContext);
}
\`\`\``;

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!canEdit) return;
    onCreateSkill({
      name,
      description,
      tags: tags
        .split(",")
        .map((t) => t.trim())
        .filter(Boolean),
      owner: owner || "Agent-System",
      riskLevel,
    });
    setName("");
    setDescription("");
    setTags("");
    setOwner("");
    setRiskLevel("low");
    setShowCreateModal(false);
  };

  const executeAssignSkill = (skillId: string) => {
    if (!assignAgentId || !canEdit) return;
    onAssignSkill(assignAgentId, skillId);
    setAssignAgentId("");
    alert("Skill deployed!");
  };

  const filteredSkills = skills.filter(
    (s) =>
      (s.name || "").toLowerCase().includes(searchQuery.toLowerCase()) ||
      (s.description || "").toLowerCase().includes(searchQuery.toLowerCase()) ||
      (s.tags || []).some((t) =>
        (t || "").toLowerCase().includes(searchQuery.toLowerCase()),
      ),
  );

  return (
    <div
      className="grid grid-cols-1 lg:grid-cols-3 gap-6"
      id="skills-registry-comp"
    >
      <SkillCatalog
        searchQuery={searchQuery}
        setSearchQuery={setSearchQuery}
        filteredSkills={filteredSkills}
        selectedSkill={selectedSkill}
        setSelectedSkill={setSelectedSkill}
        canEdit={!!canEdit}
        setShowCreateModal={setShowCreateModal}
      />
      <SkillRunbook
        selectedSkill={selectedSkill}
        getDocumentationMD={getDocumentationMD}
        assignAgentId={assignAgentId}
        setAssignAgentId={setAssignAgentId}
        agents={agents}
        executeAssignSkill={executeAssignSkill}
        canEdit={!!canEdit}
        onUpdateSkill={onUpdateSkill}
        setSelectedSkill={setSelectedSkill}
        onDeleteSkill={onDeleteSkill}
      />
      {showCreateModal && (
        <ProposeSkillModal
          name={name}
          setName={setName}
          description={description}
          setDescription={setDescription}
          tags={tags}
          setTags={setTags}
          owner={owner}
          setOwner={setOwner}
          riskLevel={riskLevel}
          setRiskLevel={setRiskLevel}
          handleFormSubmit={handleFormSubmit}
          setShowCreateModal={setShowCreateModal}
        />
      )}
    </div>
  );
}
