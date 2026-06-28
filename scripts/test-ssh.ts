import { Client } from "ssh2";

const conn = new Client();
conn
  .on("ready", () => {
    console.log("Client :: ready");
    conn.exec("uptime", (err, stream) => {
      if (err) throw err;
      stream
        .on("close", (code, signal) => {
          console.log(
            "Stream :: close :: code: " + code + ", signal: " + signal,
          );
          conn.end();
        })
        .on("data", (data) => {
          console.log("OUTPUT: " + data);
        })
        .stderr.on("data", (data) => {
          console.log("STDERR: " + data);
        });
    });
  })
  .on("error", (err) => {
    console.log("Error: " + err.message);
  })
  .connect({
    host: "102.208.228.44",
    port: 22,
    username: "root",
    password: "RyanMarv1992",
    readyTimeout: 10000,
  });
