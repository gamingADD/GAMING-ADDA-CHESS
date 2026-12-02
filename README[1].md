# Gaming Adda Online Open Chess Championship — starter

This is the first development scaffold for the independent Gaming Adda chess website.

## Included
- Responsive tournament landing page
- Registration form and provisional player IDs
- Express server and Socket.IO setup
- Server-side legal-move validation using `chess.js`
- Initial 15+10 clock data model
- API health/config endpoints

## Run locally
1. Install Node.js 20 or newer.
2. Extract this folder.
3. In this folder run `npm install`.
4. Run `npm start`.
5. Open `http://localhost:3000`.

## Important limitations — not ready for public tournament launch
- Registration and games are stored in memory and disappear when the server restarts.
- Payment collection/verification is not integrated. Do not ask players to send money to an unverified payment flow.
- Authentication, email/OTP verification, admin permissions, persistent database, tournament pairing, full clock timeout handling, anti-cheat review, audit logs, rate limits and production deployment are not yet implemented.
- The Socket.IO game events are a development scaffold, not a complete secure multiplayer service. Add authenticated player-to-game seat assignment before public use.
- The tournament bracket must be generated from the final paid/eligible player list. For 500 players, a 512-slot bracket can use 12 first-round byes, assigned transparently by published rules.

## Next development milestones
1. PostgreSQL database and secure accounts
2. Admin dashboard and verified payment integration
3. Tournament registration close and bracket generation
4. Complete server-authoritative clocks, disconnect handling and game lifecycle
5. Fair-play controls, appeals and result audit trail
6. Load testing for 500+ concurrent players and production deployment

Do not publish this starter as a live paid tournament system until these milestones are completed and tested.
