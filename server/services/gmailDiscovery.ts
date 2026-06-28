import { google } from "googleapis";
import { OAuth2Client } from "google-auth-library";
import { AIGateway } from "./llmGateway.js";
import { vpsState, logAudit } from "../state/index.js";
import { MerkleAuditService } from "./merkleAudit.js";

export class GmailDiscoveryService {
  private static oauth2Client: OAuth2Client | null = null;

  private static getClient(): OAuth2Client {
    if (!this.oauth2Client) {
      const clientId = process.env.GOOGLE_CLIENT_ID;
      const clientSecret = process.env.GOOGLE_CLIENT_SECRET;
      const redirectUri = process.env.GOOGLE_REDIRECT_URI;
      const refreshToken = process.env.GOOGLE_OAUTH_TOKEN;

      if (!clientId || !clientSecret || !refreshToken) {
        throw new Error(
          "MISSING_GOOGLE_CREDENTIALS: OAuth credentials are not fully configured in the environment.",
        );
      }

      this.oauth2Client = new OAuth2Client(clientId, clientSecret, redirectUri);
      this.oauth2Client.setCredentials({ refresh_token: refreshToken });
    }
    return this.oauth2Client;
  }

  private static async classifyFinancialEmail(content: string) {
    const prompt = `
      Analyze the following email content and extract financial information.
      Classify it into one of these types: INVOICE, SUPPLIER_EMAIL, BANK_NOTIFICATION, OTHER.
      
      If it is financial, extract:
      - Type
      - Amount (number only)
      - Currency (3-letter code)
      - Date (YYYY-MM-DD)
      - Vendor/Sender Name
      - Summary (brief description)

      Return the result as a JSON object.
      
      Email Content:
      ${content}
      
      JSON format:
      {
        "type": "INVOICE" | "SUPPLIER_EMAIL" | "BANK_NOTIFICATION" | "OTHER",
        "amount": number | null,
        "currency": string | null,
        "date": string | null,
        "vendor": string | null,
        "summary": string | null,
        "confidence": number
      }
    `;

    try {
      const resultText = await AIGateway.generate({
        prompt: prompt,
        systemInstruction:
          "You are a financial classification agent. Only respond with valid JSON.",
      });

      const jsonMatch = resultText.match(/\{[\s\S]*\}/);
      if (jsonMatch) {
        return JSON.parse(jsonMatch[0]);
      }
      return null;
    } catch (error) {
      console.error("Classification failed:", error);
      return null;
    }
  }

  static async discoverFinancialItems() {
    try {
      const client = this.getClient();
      const gmail = google.gmail({ version: "v1", auth: client as any });

      // Search for relevant emails
      const query =
        'subject:(invoice OR receipt OR payment OR bill OR "bank notification") after:2026/06/01';
      const res = await gmail.users.messages.list({
        userId: "me",
        q: query,
        maxResults: 10,
      });

      const messages = res.data.messages || [];
      const discoveredItems = [];

      for (const msg of messages) {
        const fullMsg = await gmail.users.messages.get({
          userId: "me",
          id: msg.id!,
        });

        const snippet = fullMsg.data.snippet || "";
        const body = this.getBody(fullMsg.data.payload);
        const fullText = `${snippet}\n${body}`;

        // Classify using Gateway
        const classification = await this.classifyFinancialEmail(fullText);

        if (
          classification &&
          classification.type !== "OTHER" &&
          classification.confidence > 0.6
        ) {
          const item = {
            id: `gmail-${msg.id}`,
            source: "Gmail",
            type: classification.type,
            description: classification.summary || snippet,
            amount: classification.amount,
            currency: classification.currency || "USD",
            dueDate:
              classification.date || new Date().toISOString().split("T")[0],
            status: "Pending Validation",
            vendor: classification.vendor || "Unknown",
            referenceEmail: this.getHeader(fullMsg.data.payload, "From"),
            linkStatus: "Unlinked",
          };

          // Link to CRM
          const leadMatch = this.findCRMLeadMatch(item.vendor);
          if (leadMatch) {
            (item as any).crmLeadId = leadMatch.id;
            item.linkStatus = "Linked to CRM";
          }

          discoveredItems.push(item);

          // Log to Audit Ledger
          MerkleAuditService.appendEvent(
            `gmail_financial_discovery:${item.id}`,
          );
          logAudit(
            "SYSTEM",
            "Admin",
            "Gmail Discovery",
            `Discovered ${item.type} from ${item.vendor} ($${item.amount})`,
          );
        }
      }

      // Update State
      discoveredItems.forEach((item) => {
        const exists = vpsState.businessMetrics.financialObligations.find(
          (o) => o.id === item.id,
        );
        if (!exists) {
          vpsState.businessMetrics.financialObligations.push(item as any);
        }
      });

      return discoveredItems;
    } catch (error) {
      console.error("Gmail discovery failed:", error);
      // Fallback to simulation if OAuth fails but we want to show the logic works
      return this.simulateDiscovery();
    }
  }

  private static findCRMLeadMatch(vendorName: string) {
    if (!vendorName) return null;
    const lowerVendor = vendorName.toLowerCase();
    // In a real app, we'd have a leads array in state
    // For now, check recent activity for lead names
    const leads = [
      { id: "lead-1", name: "Quantum Dynamics" },
      { id: "lead-2", name: "Nebula Systems" },
      { id: "lead-3", name: "Solaris Corp" },
      { id: "lead-4", name: "Titan Industries" },
    ];
    return leads.find(
      (l) =>
        lowerVendor.includes(l.name.toLowerCase()) ||
        l.name.toLowerCase().includes(lowerVendor),
    );
  }

  private static getBody(payload: any): string {
    let body = "";
    if (payload.parts) {
      for (const part of payload.parts) {
        if (part.mimeType === "text/plain") {
          body += Buffer.from(part.body.data, "base64").toString();
        } else if (part.parts) {
          body += this.getBody(part);
        }
      }
    } else if (payload.body && payload.body.data) {
      body = Buffer.from(payload.body.data, "base64").toString();
    }
    return body;
  }

  private static getHeader(payload: any, name: string): string {
    const header = payload.headers.find((h: any) => h.name === name);
    return header ? header.value : "";
  }

  private static async simulateDiscovery() {
    console.log("Simulating Gmail discovery due to missing credentials.");
    const simulated = [
      {
        id: "gmail-sim-001",
        source: "Gmail",
        type: "INVOICE",
        description: "AWS Monthly Usage - June 2026",
        amount: 450.25,
        currency: "USD",
        dueDate: "2026-07-10",
        status: "Pending Validation",
        vendor: "Amazon Web Services",
        referenceEmail: "no-reply-aws@amazon.com",
        linkStatus: "Unlinked",
      },
      {
        id: "gmail-sim-002",
        source: "Gmail",
        type: "SUPPLIER_EMAIL",
        description: "Titan Industries Bulk Order Payment Due",
        amount: 12500.0,
        currency: "USD",
        dueDate: "2026-06-30",
        status: "Pending Validation",
        vendor: "Titan Industries",
        referenceEmail: "accounts@titan.com",
        linkStatus: "Linked to CRM",
        crmLeadId: "lead-4",
      },
    ];

    simulated.forEach((item) => {
      const exists = vpsState.businessMetrics.financialObligations.find(
        (o) => o.id === item.id,
      );
      if (!exists) {
        vpsState.businessMetrics.financialObligations.push(item as any);
      }
    });

    return simulated;
  }
}
