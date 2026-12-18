import "dotenv/config";
import app from "./src/app.js";
import { startReservationExpirationJob } from "./src/jobs/reservationExpiration.job.js";

const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {

  if (process.env.NODE_ENV !== "production") {
    console.log(
      `EcoBite API corriendo en http://localhost:${PORT}`
    );
  }

  startReservationExpirationJob();
});
