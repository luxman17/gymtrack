import { useEffect, useState } from "react";
import { supabase } from "../supabaseClient";

export default function FriendsPanel({ user }) {
  const [allow, setAllow] = useState(false);
  const [displayName, setDisplayName] = useState("");
  const [friendId, setFriendId] = useState("");
  const [links, setLinks] = useState([]);

  useEffect(() => {
    (async () => {
      // ensure profile row exists
      await supabase.from("profiles").upsert({
        user_id: user.id,
        display_name: user.email?.split("@")[0] ?? "Me",
      });
      const { data } = await supabase
        .from("profiles")
        .select("*")
        .eq("user_id", user.id)
        .single();
      if (data) {
        setAllow(!!data.allow_leaderboards);
        setDisplayName(data.display_name || "");
      }
      refreshLinks();
    })();
    // eslint-disable-next-line
  }, []);

  async function refreshLinks() {
    const { data } = await supabase
      .from("friend_links")
      .select("*")
      .or(`inviter_id.eq.${user.id},invitee_id.eq.${user.id}`)
      .order("created_at", { ascending: false });
    setLinks(data || []);
  }

  async function saveProfile() {
    const { error } = await supabase.from("profiles").upsert({
      user_id: user.id,
      display_name: displayName || null,
      allow_leaderboards: allow,
    });
    if (error) alert(error.message);
  }

  async function sendInvite() {
    if (!friendId) return;
    const { error } = await supabase.from("friend_links").insert({
      inviter_id: user.id,
      invitee_id: friendId.trim(),
      status: "pending",
    });
    if (error) return alert(error.message);
    setFriendId("");
    refreshLinks();
  }

  async function accept(id) {
    const { error } = await supabase.from("friend_links").update({ status: "accepted" }).eq("id", id);
    if (error) return alert(error.message);
    refreshLinks();
  }

  async function cancel(id) {
    const { error } = await supabase.from("friend_links").delete().eq("id", id);
    if (error) return alert(error.message);
    refreshLinks();
  }

  const myId = user.id;

  return (
    <div style={{ border: "1px solid #eee", borderRadius: 12, padding: 12, marginBottom: 16 }}>
      <h3 style={{ marginTop: 0 }}>Friends & Privacy</h3>

      <div style={{ display: "grid", gap: 8, marginBottom: 12 }}>
        <div style={{ fontSize: 12, opacity: 0.7 }}>Your user ID (share with trusted friends):</div>
        <code style={{ userSelect: "all" }}>{myId}</code>

        <label style={{ display: "flex", alignItems: "center", gap: 8 }}>
          <input type="checkbox" checked={allow} onChange={(e) => setAllow(e.target.checked)} />
          Show me on friend leaderboards (opt-in)
        </label>

        <label style={{ display: "grid", gap: 6 }}>
          <span>Display name</span>
          <input value={displayName} onChange={(e) => setDisplayName(e.target.value)} placeholder="e.g. Luxman" />
        </label>

        <div>
          <button onClick={saveProfile}>Save profile</button>
        </div>
      </div>

      <div style={{ display: "grid", gap: 8 }}>
        <div style={{ fontWeight: 600 }}>Add friend (by user ID)</div>
        <div style={{ display: "flex", gap: 8 }}>
          <input
            value={friendId}
            onChange={(e) => setFriendId(e.target.value)}
            placeholder="Paste friend's user ID"
            style={{ flex: 1 }}
          />
          <button onClick={sendInvite}>Send invite</button>
        </div>
      </div>

      <div style={{ marginTop: 16 }}>
        <div style={{ fontWeight: 600, marginBottom: 8 }}>Friend links</div>
        <table style={{ width: "100%", borderCollapse: "collapse" }}>
          <thead>
            <tr><Th>Inviter</Th><Th>Invitee</Th><Th>Status</Th><Th></Th></tr>
          </thead>
          <tbody>
            {links.map((l) => {
              const iAmInvitee = l.invitee_id === myId;
              const canAccept = iAmInvitee && l.status === "pending";
              const iAmInviter = l.inviter_id === myId;
              return (
                <tr key={l.id} style={{ borderTop: "1px solid #eee" }}>
                  <Td>{l.inviter_id}</Td>
                  <Td>{l.invitee_id}</Td>
                  <Td>{l.status}</Td>
                  <Td style={{ whiteSpace: "nowrap" }}>
                    {canAccept && <button onClick={() => accept(l.id)} style={{ marginRight: 8 }}>Accept</button>}
                    {iAmInviter && <button onClick={() => cancel(l.id)}>Cancel</button>}
                  </Td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function Th({ children }) {
  return <th style={{ textAlign: "left", padding: "6px 6px", fontSize: 13, opacity: 0.7 }}>{children}</th>;
}
function Td({ children }) {
  return <td style={{ padding: "8px 6px", fontSize: 13 }}>{children}</td>;
}
