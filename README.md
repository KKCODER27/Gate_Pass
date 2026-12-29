# SmartGate

SmartGate is a React + TypeScript frontend prototype for university security gate operations. It is designed for one campus and one main gate. It does not control physical gate hardware.

## Run locally

```powershell
npm install
npm run dev
```

Open `http://localhost:5173`.

## Validate and build

```powershell
npm run lint
npm run build
npm run preview
```

## Demonstration access

Choose a role on the sign-in screen:

- Security Guard
- Security Officer
- System Administrator
- Vehicle Owner
- Dean, Campus Affairs

Authentication is a frontend-only demonstration. Role checks in the browser are not a security boundary; a future API must enforce authorization on every protected operation.

## Project structure

- `src/components/` — application shell and shared page components
- `src/data/store.ts` — typed prototype state and demonstration records
- `src/pages/` — dashboard, gate workstation, vehicle/visitor workflows, security and admin workflows
- `src/types.ts` — shared domain types

## Included workflows

- Manual vehicle lookup, physical verification, entry/exit recording, duplicate movement prevention, and audited restricted-entry override
- Vehicle registry, suspension/reactivation, registration review, and duplicate registration prevention on approval
- Visitor registration, pass identifier QR generation, and check-in/check-out
- Overstay questioning and escalation, incident reporting, restrictions
- Dean correspondence and PDF generation
- Filtered operational reports with CSV/PDF export
- Notifications, user administration, audit history, and emergency mode status

Prototype data persists in browser `localStorage`; the selected demonstration identity persists in `sessionStorage`.

## Backend integration boundary

No backend is implemented or called. `VITE_API_BASE_URL` is reserved for future FastAPI integration. Replace the local prototype state operations with a centralized API service before production use.

## Limitations

- Authentication, authorization, audit immutability, and QR pass verification are not production security controls.
- Browser storage is local to the current browser and device.
- PDF and CSV files are generated client-side.
- No CCTV, ANPR, RFID, barrier control, parking-space management, or facial recognition is included.
