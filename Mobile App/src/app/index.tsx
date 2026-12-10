import { useEffect, useState } from "react";
import { FlatList, KeyboardAvoidingView, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from "react-native";

// Backend URL for API requests.
//const BACKEND_URL = "http://192.168.1.18:8000";
const BACKEND_URL = "http://100.65.41.67:8000";

const categories = [
  { category_id: 1, category_name: "Hardware", category_desc: "Hardware issues" },
  { category_id: 2, category_name: "Software", category_desc: "Software issues" },
  { category_id: 3, category_name: "Cyber Incident", category_desc: "Security Issues" },
];

// DetailRow component to display a label and its value in a row. Used in the ticket detail view to show ticket properties like priority, status, etc.
function DetailRow({ label, value }) {
  return (
    <View style={styles.row}>
      <Text style={styles.detailLabel}>{label}</Text>
      <Text style={styles.detailValue}>{value}</Text>
    </View>
  );
}

// PriorityBadge component to display a badge on ticket with priority level. The badge color changes based on the priority level (High, Medium, Low).
function PriorityBadge({ label, color }) {
  return (
    <View
      style={{
        backgroundColor: color + "22",
        paddingHorizontal: 10,
        paddingVertical: 4,
        borderRadius: 999,
        alignSelf: "flex-start",
        marginTop: 6,
      }}
    >
     <Text style={{ color, fontSize: 12, fontWeight: "700" }}>{label}</Text> 
    </View>
  );
}

// Priority rankings that are used to sort tickets by priority.
const priorityRank = {
  High: 1,
  Medium: 2,
  Low: 3,
};

// Status rankings that are used to sort tickets by status.
const statusRank = {
  Open: 1,
  InProgress: 2,
  Closed: 3,
};

// Colors for each priority level.
const priorityColors = {
  High: "#dc2626",
  Medium: "#f59e0b",
  Low: "#16a34a",
};

// Function to format date into a readable string. If date is null/undefined, return "Unknown".
function formatDate(value) {
  if (!value) return "Unknown";
  return new Date(value).toLocaleString("en-US", {
    month:"short",
    day:"numeric",
    year:"numeric",
    hour:"numeric",
    minute:"numeric",
  });
}

// Theme object that defines the accent color used throughout the app. Can be changed to quickly update the accent color in the app.
const theme = {
  colors: {
    accent: "#1b4038",
  },
};

// Hardcoded test user credentials for demonstration purposes. In a real application, user authentication would be handled securely with a backend API.
const testUser = { email: "andrew@test.com", password: "password123"}



// MAIN app component.
export default function App() {

  // State variables.
  const [selectedQueue, setSelectedQueue] = useState(null);
  const [selectedTicket, setSelectedTicket] = useState(null);
  const [searchText, setSearchText] = useState("");
  const [sortBy, setSortBy] = useState("priority");
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loginError, setLoginError] = useState(false);
  const [replyText, setReplyText] = useState("");
  const [sessionExpired, setSessionExpired] = useState(false);
  const [loadingTickets, setLoadingTickets] = useState(false);

  // State variables for API data and authentication token.
  const [accessLevel, setAccessLevel] = useState(null);
  const [apiCategories, setApiCategories] = useState([]);
  const [token, setToken] = useState(null);
  const [apiTickets, setApiTickets] = useState([]);
  const [ticketComments, setTicketComments] = useState([]); 
  const [internalComments, setInternalComments] = useState([]);
  const [isInternal, setIsInternal] = useState(false);

  // Function to log out the user. Resets all relevant state variables and sets sessionExpired to true.
  const logout = () => {
    setIsLoggedIn(false);
    setToken(null);
    setSelectedQueue(null);
    setSelectedTicket(null);
    setApiTickets([]);
    setTicketComments([]);
    setSessionExpired(true);
  };

  // Fetch categories from the backend API when the component mounts.
  useEffect(() => {
    fetch(`${BACKEND_URL}/categories`)
      .then((res) => res.json())
      .then((data) => setApiCategories(data))
      .catch((error) => console.error("Error fetching categories:", error));
  }, []);

  // Function to send a reply to a selected ticket.
  const sendReply = async () => {
    if (replyText.trim() === "") return; // Do not send empty replies.
    try {
      const endpoint = isInternal ? "/internal-comments" : "/comments";
      const res = await fetch(`${BACKEND_URL}/tickets/${selectedTicket.ticket_id}${endpoint}`, {        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ comment_desc: replyText }),
      });

      if (res.status === 401) {
        console.error("Unauthorized access. Please log in again.");
        logout();
        return;
      }

      if (!res.ok) {
        console.error("Error sending reply:", res.status);
        return;
      }

      setReplyText(""); // Clear the reply input field.
      loadComments(selectedTicket.ticket_id, token); // Reload comments for the ticket.
      loadInternalComments(selectedTicket.ticket_id, token); // Reload internal comments for the ticket.
    } catch (error) {
      console.error("Error sending reply:", error);
    }
  };

  const updateStatus = async (newStatus) => {
    try {
      const res = await fetch(`${BACKEND_URL}/tickets/${selectedTicket.ticket_id}/status`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ status: newStatus }),
      });

      if (res.status === 401) {
        console.error("Unauthorized access. Please log in again.");
        logout();
        return;
      }

      if (!res.ok) {
        console.error("Error updating status:", res.status);
        return;
      }

      // Reload tickets to reflect the updated status.
      setSelectedTicket({ ...selectedTicket, status: newStatus });
      loadTickets(token);
      loadComments(selectedTicket.ticket_id, token);
      loadInternalComments(selectedTicket.ticket_id, token);
    } catch (error) {
      console.error("Error updating status:", error);
    }
  };

    // Function to log in by sending a request to the backend.
    const loginBackend = async () => {
    try {
      const res = await fetch(`${BACKEND_URL}/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ user_email: email, user_password: password }),
      });
      if (!res.ok) {
        setLoginError(true);
        return false;
      }
      const data = await res.json();

      return data;
     
    } catch (error) {
      console.error("Error logging in:", error);
      setLoginError(true);
      return false;
    }
  };
  
  // Function to load tickets from the backend.
  const loadTickets = async (authToken) => {
    try {
      setTicketComments([]);
      setLoadingTickets(true);

      const res = await fetch(`${BACKEND_URL}/tickets`, {
        headers: { Authorization: `Bearer ${authToken}` },
      });

      // Handle unauthorized access by logging out the user and showing an error message.
      if (res.status === 401) {
        console.error("Unauthorized access. Please log in again.");
        logout();
        return;
      }
      if (!res.ok) {
        console.error("Error fetching tickets:", res.status);
        return;
      }
      const data = await res.json();
      setApiTickets(data);
    } catch (error) {
      console.error("Error fetching tickets:", error);
    } finally {
      setLoadingTickets(false);
    }

  };

  // Function to load comments for a specific ticket from the backend.
  const loadComments = async (ticketId, authToken) => {
    try {
      const res = await fetch(`${BACKEND_URL}/tickets/${ticketId}/comments`, {
        headers: { Authorization: `Bearer ${authToken}` },
      });

      // Handle unauthorized access by logging out the user and showing an error message.
      if (res.status === 401) {
        console.error("Unauthorized access. Please log in again.");
        logout();
        return;
      }
      if (!res.ok) {
        console.error("Error fetching comments:", res.status);
        return;
      }
      const data = await res.json();
      setTicketComments(data);
    } catch (error) {
      console.error("Error fetching comments:", error);
    }
  };

  const loadInternalComments = async (ticketId, authToken) => {
    try {
      const res = await fetch(`${BACKEND_URL}/tickets/${ticketId}/internal-comments`, {
        headers: { Authorization: `Bearer ${authToken}` },
      });

      if (res.status === 401) {
        console.error("Unauthorized access. Please log in again.");
        logout();
        return;
      }
      if (!res.ok) {
        console.error("Error fetching internal comments:", res.status);
        return;
      }
      const data = await res.json();
      setInternalComments(data);
    } catch (error) {
      console.error("Error fetching internal comments:", error);
    }
  };

  // If the user is not logged in, show the login form.
  if(!isLoggedIn){
    return (
      <View style={styles.container}>
        <Text style={styles.header}>Sign In</Text>
        <TextInput
          style={styles.search}
          placeholder="Email"
          placeholderTextColor="#9ca3af"
          autoCapitalize="none"
          keyboardType="email-address" 
          value={email} 
          onChangeText={setEmail}
        />
        <TextInput
          style={styles.search}
          placeholder="Password"
          placeholderTextColor="#9ca3af"
          secureTextEntry
          value={password}
          onChangeText={setPassword}
        />

        <Pressable
          style={styles.LoginButton}
          onPress={async () => {
            const result = await loginBackend();
            if(result && result.access_level === 3){
              setToken(result.access_token);
              setAccessLevel(result.access_level);
              setIsLoggedIn(true);
              setLoginError(false);
              setSessionExpired(false);
              loadTickets(result.access_token);
            } else if (result) {
              setLoginError(true);
            }
          }}
        >
          <Text style={styles.LoginButtonText}>Continue</Text>
        </Pressable>
        {loginError && (
          <Text style={styles.errorText}>Email or password is incorrect please try again...</Text>
        )}
        {sessionExpired && (
          <Text style={styles.errorText}>Session expired, please log in again...</Text>
        )}
      </View>
    );
  }

  // If a ticket is selected, show the ticket detail view.
  if (selectedTicket) {
    return (
    <KeyboardAvoidingView style={styles.container} behavior="padding">
      <ScrollView keyboardShouldPersistTaps="handled">
        <Pressable
          onPress={() => {
            setSelectedTicket(null);
            setTicketComments([]);
            setInternalComments([]);
          }}
        > 
          <Text style={styles.back}>← Back</Text>
        </Pressable>
        <Text style={styles.detailTitle}>{selectedTicket.title}</Text>

        <View style={styles.card}>
          <DetailRow label="Priority" value={selectedTicket.priority} />
          <DetailRow label="Status" value={selectedTicket.status} />
          <DetailRow label="Assigned to" value={selectedTicket.assigned_to ?? "Unassigned"} />
          <DetailRow label="Created by" value={selectedTicket.created_by} />
          <DetailRow label="Created" value={formatDate(selectedTicket.created)} />
        </View>

        <View style={styles.card}>
          <Text style={styles.sectionLabel}>Change Status</Text>
          <View style={styles.sort}>
            {["Open", "In Progress", "Closed"].map((s) => (
              <Pressable
              key={s}
              style={[styles.sortButton, selectedTicket.status === s && styles.sortButtonActive]}
              onPress={() => updateStatus(s)}
              >
                <Text style={[styles.sortButtonText, selectedTicket.status === s && styles.sortButtonTextActive]}>{s}</Text>
              </Pressable>
            ))}
            </View>
          </View>

        <View style={styles.card}>
          <Text style={styles.sectionLabel}>Description</Text>
          <Text style={styles.cardDesc}>{selectedTicket.description}</Text>
        </View>

        <View style={styles.card}>
          <Text style={styles.sectionLabel}>Comments</Text>

          <View style={styles.sort}>
            <Pressable
              style={[styles.sortButton, !isInternal && styles.sortButtonActive]}
              onPress={() => setIsInternal(false)}
            >
              <Text style={[styles.sortButtonText, !isInternal && styles.sortButtonTextActive]}>Public</Text>
            </Pressable>
            <Pressable
              style={[styles.sortButton, isInternal && styles.sortButtonActive]}
              onPress={() => setIsInternal(true)}
            >
              <Text style={[styles.sortButtonText, isInternal && styles.sortButtonTextActive]}>Internal</Text>
            </Pressable>
          </View>

          {internalComments.map((c) => (
          <View key={`internal-${c.internal_comment_id}`} style={styles.internalRow}>              
            <Text style={styles.internalLabel}>
              Internal note · {c.user} · {formatDate(c.date_created)}
              </Text>              
              <Text style={styles.cardDesc}>{c.internal_comment_desc}</Text>
            </View>
          ))} 
          {ticketComments.map((c) => (
            <View key={c.comment_id} style={styles.commentRow}>
              <Text style={styles.commentUser}>{c.user} · {formatDate(c.date_created)} </Text>
              <Text style={styles.cardDesc}>{c.comment_desc}</Text>
            </View>
          ))}

          <TextInput
            style={styles.search}
            placeholder="Reply..."
            placeholderTextColor="#9ca3af"
            value={replyText}
            onChangeText={setReplyText}
            multiline
            />
            <Pressable style={styles.sendButton} onPress={sendReply}>
              <Text style={styles.sendText}>Send</Text>
            </Pressable>
        </View>

      </ScrollView>
    </KeyboardAvoidingView>
    );
  }

  // If a queue is selected, show the tickets in that queue.
  if (selectedQueue) {
    const queueTickets = apiTickets.filter(
      (t) => t.category === selectedQueue.category_name && t.title.toLowerCase().includes(searchText.toLowerCase())
    );

    if (sortBy === "priority") {
      queueTickets.sort((a,b) => priorityRank[a.priority] - priorityRank[b.priority]);
    } else {
      queueTickets.sort((a, b) => statusRank[a.status] - statusRank[b.status]);
    }

    return (
      <View style={styles.container}>
        <Pressable onPress={() => setSelectedQueue(null)}>
          <Text style={styles.back}>← Back</Text>
        </Pressable>

        <Text style={styles.header}>{selectedQueue.category_name}</Text>
        <TextInput
          style={styles.search}
          placeholder="Search tickets..."
          placeholderTextColor="#9ca3af"
          value={searchText}
          onChangeText={setSearchText}
        />

        <View style={styles.sort}>
          <Pressable
            style={[styles.sortButton, sortBy === "priority" && styles.sortButtonActive]}
            onPress={() => setSortBy("priority")}
          >
            <Text style={[styles.sortButtonText, sortBy === "priority" && styles.sortButtonTextActive]}>Priority</Text>
          </Pressable>
          <Pressable
            style={[styles.sortButton, sortBy === "status" && styles.sortButtonActive]}
            onPress={() => setSortBy("status")}
          >
            <Text style={[styles.sortButtonText, sortBy === "status" && styles.sortButtonTextActive]}>Status</Text>
          </Pressable>
        </View>

        {loadingTickets && (
          <Text style={styles.cardDesc}>Loading tickets...</Text>
        )}

        <FlatList
          data={queueTickets}
          keyExtractor={(item) => String(item.ticket_id)}
          ListEmptyComponent={<Text style={styles.cardDesc}>No tickets for this search...</Text>}
          renderItem={({ item }) => (
            <Pressable
              style={styles.card}
              onPress={() => {
                setSelectedTicket(item);
                loadComments(item.ticket_id, token);
                loadInternalComments(item.ticket_id, token);
              }}
            > 
              <Text style={styles.cardTitle}>{item.title}</Text>
              <PriorityBadge label={item.priority} color={priorityColors[item.priority]} />
              <Text style={styles.cardDesc}>{item.status}</Text>
            </Pressable>
            
          )}
        />
      </View>
    );
  }

  
  return (
    <View style={styles.container}>
      <Text style={styles.header}>Ticket Queues</Text>
      <FlatList
        data={apiCategories.length > 0 ? apiCategories : categories}
        keyExtractor={(item) => String(item.category_id)}
        renderItem={({ item }) => (
          <Pressable style={styles.card} onPress={() => setSelectedQueue(item)}>
            <Text style={styles.queueTitle}>{item.category_name}</Text>
            <Text style={styles.queueDesc}>{item.category_desc}</Text>
            <Text style={styles.count}>
              {apiTickets.filter((t) => t.category === item.category_name).length} tickets
            </Text>
          </Pressable>
        )}
      />
    </View>
  );
}


// Styles for app, defines how the app looks visually.
const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#0f172a", paddingTop: 60, paddingHorizontal: 16 },
  header: { fontSize: 28, fontWeight: "bold", marginBottom: 16, textAlign: "center", color: "#f1f5f9" },
  detailTitle: { fontSize: 24, fontWeight: "bold", color: "#f1f5f9", marginBottom: 16},
  back: { fontSize: 16, color: "#f1f5f9", marginBottom: 12 },
  row: { flexDirection: "row", justifyContent: "space-between", paddingVertical: 8, borderBottomWidth: 1, borderBottomColor: "#334155" },
  detailLabel: { fontSize: 14, color: "#94a3b8" },
  detailValue: { fontSize: 14, fontWeight: "600", color: "#f1f5f9" },
  sectionLabel: { fontSize: 12, color: "#94a3b8", marginBottom: 6 },
  search: {backgroundColor: "#1e293b", padding: 16, borderRadius: 15, fontSize: 16, marginBottom: 14, borderWidth: 0.75, borderColor: "#334155", color: "#f1f5f9"},
  card: {
    backgroundColor: "#1e293b",
    padding: 18,
    borderRadius: 10,
    borderLeftWidth: 8,
    borderLeftColor: theme.colors.accent,
    marginBottom: 14,
    shadowColor: "#000",
    shadowOpacity: 0.1,
    shadowRadius: 6,
    shadowOffset: { width: 0, height: 2 },
    elevation: 2,
  },
  queueTitle: { fontSize: 18, fontWeight: "700", color: "#ffffff", letterSpacing: 0.3, textShadowColor: "#60a5fa", textShadowOffset: { width: 0, height: 0 }, textShadowRadius: 10 },
  queueDesc: { fontSize: 12, fontWeight: "700", color: "#f1f5f9", backgroundColor: "#334155", paddingHorizontal: 10, paddingVertical: 4, borderRadius: 999, alignSelf: "flex-start", marginTop: 10, overflow: "hidden" },
  cardTitle: { fontSize: 18, fontWeight: "600", color: "#f1f5f9" },
  cardDesc: { fontSize: 14, color: "#f1f5f9", marginTop: 4 },
  count: { fontSize: 14, fontStyle: "italic", color: "#f1f5f9", marginTop: 4},
  priority: { fontSize: 14, fontWeight: "700"},
  errorText: { fontSize: 14, color: "#dc2626", marginTop: 12, textAlign: "center"},
  commentRow: {paddingVertical: 8, borderBottomWidth: 1, borderBottomColor: "#334155"},
  commentUser: {fontSize: 12, fontWeight: "600", color: "#94a3b8", marginBottom: 2}, 
  internalRow: {paddingVertical: 8, paddingHorizontal: 10, marginVertical: 4, borderRadius: 8, backgroundColor: "#422006", borderWidth: 1, borderColor: "#f59e0b"},
  internalLabel: {fontSize: 12, fontWeight: "700", color: "#fde68a", marginBottom: 2},
  sendButton: { backgroundColor: theme.colors.accent, paddingVertical: 10, borderRadius: 10, alignItems: "center", marginTop: 8},
  sendText: { color: "white", fontWeight: "600", fontSize: 14},
  LoginButton: { backgroundColor: theme.colors.accent, paddingVertical: 14, borderRadius: 10, alignItems: "center", marginTop: 8},
  LoginButtonText: { color: "white", fontWeight: "600", fontSize: 16},
  sort: { flexDirection: "row", marginBottom: 14, gap: 8 },
  sortButton: { paddingVertical: 8, paddingHorizontal: 16, borderRadius: 999, borderWidth: 1, borderColor: "#334155", backgroundColor: "#334155" },
  sortButtonActive: { backgroundColor: "#3b82f6", borderColor: "#3b82f6" },
  sortButtonText: { color: "#f1f5f9", fontWeight: "600" },
  sortButtonTextActive: { color: "#f1f5f9" },
});