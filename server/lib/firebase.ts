import {
  initializeApp as initializeAdminApp,
  getApps as getAdminApps,
  App as AdminApp,
} from "firebase-admin/app";
import { getFirestore as getAdminFirestore } from "firebase-admin/firestore";
import {
  initializeApp as initializeClientApp,
  getApp as getClientApp,
  getApps as getClientApps,
} from "firebase/app";
import {
  getFirestore as getClientFirestore,
  initializeFirestore,
} from "firebase/firestore";
import fs from "fs";
import path from "path";

let adminApp: AdminApp | null = null;
let clientApp: any = null;
let clientDb: any = null;

function getConfig() {
  try {
    const configPath = path.resolve(
      process.cwd(),
      "firebase-applet-config.json",
    );
    if (fs.existsSync(configPath)) {
      return JSON.parse(fs.readFileSync(configPath, "utf-8"));
    }
  } catch (err) {}
  return null;
}

/**
 * In AI Studio, the Admin SDK often fails with PERMISSION_DENIED on non-default databases.
 * We provide both Admin and Client SDK instances.
 */
export function getAdminFirestoreInstance(): any {
  if (!adminApp) {
    const apps = getAdminApps();
    if (apps.length > 0) {
      adminApp = apps[0];
    } else {
      const config = getConfig();
      if (config && config.projectId) {
        adminApp = initializeAdminApp({ projectId: config.projectId });
      } else {
        adminApp = initializeAdminApp();
      }
    }
  }

  const config = getConfig();
  if (config && config.firestoreDatabaseId) {
    return getAdminFirestore(adminApp, config.firestoreDatabaseId);
  }
  return getAdminFirestore(adminApp);
}

/**
 * Generic getter that prefers Admin SDK but can fallback.
 * NOTE: The return type depends on which SDK is used.
 */
export function getFirestore(): any {
  return getAdminFirestoreInstance();
}

export function getClientFirestoreInstance(): any {
  if (clientDb) return clientDb;

  if (!clientApp) {
    const apps = getClientApps();
    if (apps.length > 0) {
      clientApp = apps[0];
    } else {
      const config = getConfig();
      if (config) {
        clientApp = initializeClientApp(config);
      } else {
        throw new Error("Firebase config not found");
      }
    }
  }

  const config = getConfig();
  if (config && config.firestoreDatabaseId) {
    clientDb = initializeFirestore(
      clientApp,
      { experimentalAutoDetectLongPolling: true },
      config.firestoreDatabaseId,
    );
  } else {
    clientDb = initializeFirestore(clientApp, {
      experimentalAutoDetectLongPolling: true,
    });
  }

  return clientDb;
}
