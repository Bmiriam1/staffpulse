# StaffPulse 🚀

> Internal HR companion — Leave management, Employee of the Month, and Recognition Wall.

## Stack
- **Backend**: ASP.NET Core 8 Web API (C#)
- **Frontend**: React 18 + TypeScript + Tailwind CSS
- **DB**: SQL Server (EF Core)
- **Realtime**: SignalR (Recognition Wall feed)
- **Auth**: JWT Bearer tokens

## Modules
| Module | Description |
|---|---|
| 🗓 Leave Management | Request, approve, track leave |
| 🏆 Employee of the Month | Peer nominations + voting |
| 📣 Recognition Wall | Shoutouts feed |
| 📊 Dashboard | Overview, birthdays, EOTM leaderboard |

## Quick Start

### Backend
```bash
cd backend/StaffPulse.API
dotnet restore
dotnet ef database update
dotnet run
```

### Frontend
```bash
cd frontend
npm install
npm run dev
```

## Project Structure
```
staffpulse/
├── backend/
│   └── StaffPulse.API/
│       ├── Controllers/
│       ├── Models/
│       ├── DTOs/
│       ├── Services/
│       ├── Data/
│       ├── Hubs/          ← SignalR
│       └── Middleware/
└── frontend/
    └── src/
        ├── components/
        │   ├── layout/
        │   ├── leave/
        │   ├── recognition/
        │   ├── dashboard/
        │   └── eotm/
        ├── pages/
        ├── hooks/
        ├── services/      ← API clients
        ├── store/         ← Zustand state
        └── types/
```
