# TWIN AVATAR STATE-MAPPING BLUEPRINT

## 1. Visual Identity

The Sovereign OS maps digital twin telemetry to real-time visual states using a deterministic `TwinState` stream.

## 2. Hemisync and Load Indicators

- **Halo (Governance):** Glows blue during routine polling, pulses red during active overrides or SSH breach attempts.
- **Heart/Core (Identity):**
  - Steady pulse: Valid Auth token (Google OIDC).
  - Flickering amber: Re-authentication needed or role mapped to Guest.
- **Hands (Treasury Actions):** Emits particle effects when the `TreasuryService` releases capital or marks a settlement.

## 3. Data Integration

The UI polls `/api/me/twin` and uses `useAppState` hook to render stats. The `SovereignIdentityPanel` displays the real human's profile linked to the agentic Twin. The avatar (when rendered in 3D WebGL or advanced SVG representation) will parse the JSON payloads emitted by these endpoints directly.

## 4. Live Operation

Because `SovereignIdentityPanel` executes a forced sync on `/api/me/sync`, the frontend stays aligned with the Merkle ledger and backend treasury states. The Twin ceases to be an avatar and becomes an operational UI.
