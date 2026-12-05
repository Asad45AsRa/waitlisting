/**
 * PerpBridge: include in public/game/index.html BEFORE your game.js
 *   <script src="/game/perpbridge.js"></script>
 *
 * The game runs on the same domain (iframe), so the login cookie is sent automatically.
 *
 *   const state = await PerpBridge.load();          // { points, level, attempts } -> start HUD from here
 *   const run   = await PerpBridge.startRun();      // call when the ship launches (a new attempt)
 *   ... player plays ...
 *   const saved = await PerpBridge.endRun(pointsEarnedThisRun, levelReached); // call on game over
 *   // saved = { points, level, attempts }  (new totals, show them in the HUD)
 */
(function () {
  var runId = null;
  var runP = null; // pending startRun() so a very fast game over still finds its runId

  async function call(url, body) {
    var res = await fetch(url, body === undefined ? { credentials: "include" } : {
      method: "POST", credentials: "include", keepalive: true, // keepalive: the save still arrives if the player jumps to the leaderboard right away
      headers: { "Content-Type": "application/json" }, body: JSON.stringify(body),
    });
    var data = await res.json().catch(function () { return {}; });
    if (res.status === 401) { window.top.location.href = "/play"; throw new Error("Not signed in"); }
    if (!res.ok) throw new Error(data.error || "Request failed");
    return data;
  }

  window.PerpBridge = {
    load: function () { return call("/api/game/state"); },
    startRun: function () {
      runId = null;
      runP = call("/api/game/start", {}).then(function (d) { runId = d.runId; return d; });
      return runP;
    },
    endRun: async function (gained, level, save) {
      if (runP) { try { await runP; } catch (e) { /* handled below */ } }
      if (!runId) throw new Error("startRun() was not called");
      var id = runId; runId = null;
      return call("/api/game/submit", { runId: id, gained: Math.floor(gained), level: Math.floor(level), save: save });
    },
  };
})();