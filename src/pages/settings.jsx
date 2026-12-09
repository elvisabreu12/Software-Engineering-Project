import React, { useState, useEffect } from 'react';
import Sidebar from '../components/Sidebar';
import ProfileSettingsCard from '../components/settings/profilesettingsCard';
import PasswordSettingsCard from '../components/settings/passwordsettingscard';
import AppearanceSettingsCard from '../components/settings/appearencesettingsCard';
import '../styles/theme.css';
import '../styles/dash.css';
import '../styles/dark.css';

export default function SettingsPage({
  currentUser,
  setCurrentUser,
  api,
  onClearChat,
  onLogout,
}) {
  const [profile, setProfile] = useState(currentUser || null);
  const [loadError, setLoadError] = useState(null);
  const [chatMsg, setChatMsg] = useState(null);

 
  useEffect(() => {
    let isMounted = true;

    async function loadProfile() {
      if (!currentUser) return;
      try {
        const data = await api('/profile');
        if (isMounted) {
          setProfile(data);
          setLoadError(null);
        }
      } catch (err) {
        if (isMounted) {
          setLoadError(err.message || 'Failed to load profile.');
        }
      }
    }

    loadProfile();
    return () => {
      isMounted = false;
    };
  }, [currentUser, api]);

  
  const handleProfileUpdated = (updatedProfile) => {
    setProfile(updatedProfile);
    if (setCurrentUser) {
      setCurrentUser((prev) => ({
        ...prev,
        user_name: updatedProfile.user_name,
        user_email: updatedProfile.user_email,
      }));
    }
  };

  const handleClearChat = () => {
    if (onClearChat) {
      onClearChat();
    } else {
      
      localStorage.removeItem('wr_chat_history');
    }
    setChatMsg('Chat history cleared.');
  };

  const isStaffOrAdmin = (currentUser?.access_level ?? currentUser?.role_id ?? 1) >= 2;

  return (
    <div className="app-shell">
      <Sidebar
        currentUser={profile || currentUser}
        activePage="settings"
        onLogout={onLogout}
      />

      <div className="main-container">
        <header>
          <div className="header-title">Settings</div>
        </header>

        <div className="content" id="content">
          {loadError && <div className="msg error">{loadError}</div>}

          
          <ProfileSettingsCard
            initialProfile={profile}
            api={api}
            onProfileUpdated={handleProfileUpdated}
          />

         
          <PasswordSettingsCard api={api} />

          
          <AppearanceSettingsCard />

          
          {isStaffOrAdmin && (
            <div className="ticket-section" id="skills-card">
              <div className="setting-row">
                <div>
                  <h3>Skills</h3>
                  <div className="section-sub" style={{ marginBottom: 0 }}>
                    Choose the kinds of issues you can handle. New tickets are matched to
                    agents by these skills.
                  </div>
                </div>
                <a className="btn-light" href="/profile" style={{ textDecoration: 'none' }}>
                  Manage skills
                </a>
              </div>
            </div>
          )}

          
          <div className="ticket-section">
            <div className="setting-row">
              <div>
                <h3>Helpdesk assistant</h3>
                <div className="section-sub" style={{ marginBottom: 0 }}>
                  Removes your conversation with the chatbot from this browser. Nothing else
                  is affected.
                </div>
              </div>
              <button
                type="button"
                className="btn-light"
                id="clear-chat"
                onClick={handleClearChat}
              >
                Clear chat history
              </button>
            </div>
            {chatMsg && (
              <div id="chat-msg" className="msg ok" style={{ margin: '16px 0 0' }}>
                {chatMsg}
              </div>
            )}
          </div>

          
          <div className="ticket-section">
            <div className="setting-row">
              <div>
                <h3>Session</h3>
                <div className="section-sub" style={{ marginBottom: 0 }} id="session-info">
                  {profile
                    ? `Signed in as ${profile.user_email} (${profile.role}).`
                    : 'Loading session...'}
                </div>
              </div>
              <button
                type="button"
                className="danger-btn"
                id="logout-btn"
                onClick={onLogout}
              >
                Log out
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}