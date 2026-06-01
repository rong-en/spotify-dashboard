import React, { useEffect, useState } from "react";
import { getTopArtists, getTopTracks } from "./spotify";
import Dashboard from "./Dashboard";

const CLIENT_ID = process.env.REACT_APP_SPOTIFY_CLIENT_ID;
const REDIRECT_URI = process.env.REACT_APP_REDIRECT_URI;
const SCOPES = "user-top-read user-read-recently-played";

function generateRandomString(length) {
  const chars = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789";
  let result = "";
  for (let i = 0; i < length; i++) {
    result += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return result;
}

async function generateCodeChallenge(verifier) {
  const data = new TextEncoder().encode(verifier);
  const digest = await crypto.subtle.digest("SHA-256", data);
  return btoa(String.fromCharCode(...new Uint8Array(digest)))
    .replace(/\+/g, "-").replace(/\//g, "_").replace(/=/g, "");
}

async function login() {
  const verifier = generateRandomString(128);
  const challenge = await generateCodeChallenge(verifier);
  localStorage.setItem("code_verifier", verifier);

  const params = new URLSearchParams({
    client_id: CLIENT_ID,
    response_type: "code",
    redirect_uri: REDIRECT_URI,
    scope: SCOPES,
    code_challenge_method: "S256",
    code_challenge: challenge,
  });

  window.location = `https://accounts.spotify.com/authorize?${params}`;
}

async function getToken(code) {
  const verifier = localStorage.getItem("code_verifier");

  const response = await fetch("https://accounts.spotify.com/api/token", {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({
      client_id: CLIENT_ID,
      grant_type: "authorization_code",
      code,
      redirect_uri: REDIRECT_URI,
      code_verifier: verifier,
    }),
  });

  const data = await response.json();
  return data.access_token;
}

function App() {
  const [token, setToken] = useState(null);
  const [topArtists, setTopArtists] = useState(null);
  const [topTracks, setTopTracks] = useState(null);

  async function fetchData(accessToken) {
    const artists = await getTopArtists(accessToken);
    const tracks = await getTopTracks(accessToken);
    setTopArtists(artists.items);
    setTopTracks(tracks.items);
  }

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const code = params.get("code");

    if (code) {
      getToken(code).then((accessToken) => {
        localStorage.setItem("spotify_token", accessToken);
        setToken(accessToken);
        window.history.replaceState({}, "", "/");
        fetchData(accessToken);
      });
    } else {
      const stored = localStorage.getItem("spotify_token");
      if (stored) {
        setToken(stored);
        fetchData(stored);
      }
    }
  }, []);

  // 로그인 안 된 경우 → 로그인 페이지
  if (!token) {
    return (
      <div style={{
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        minHeight: "100vh",
        background: "#121212",
        fontFamily: "'Helvetica Neue', sans-serif",
      }}>
        <div style={{ fontSize: "48px", marginBottom: "16px" }}>🎵</div>
        <h1 style={{ color: "#fff", fontSize: "32px", marginBottom: "8px" }}>
          Spotify 취향 대시보드
        </h1>
        <p style={{ color: "#aaa", fontSize: "16px", marginBottom: "48px" }}>
          나의 음악 취향을 한눈에 확인해보세요
        </p>
        <button
          onClick={login}
          style={{
            background: "#1DB954",
            color: "#fff",
            border: "none",
            borderRadius: "50px",
            padding: "16px 48px",
            fontSize: "16px",
            fontWeight: "bold",
            cursor: "pointer",
            letterSpacing: "1px",
          }}
          onMouseEnter={e => e.target.style.transform = "scale(1.05)"}
          onMouseLeave={e => e.target.style.transform = "scale(1)"}
        >
          Spotify로 로그인
        </button>
      </div>
    );
  }

  // 로그인 됐지만 데이터 로딩 중
  if (!topArtists || !topTracks) {
    return (
      <div style={{
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        minHeight: "100vh",
        background: "#121212",
        color: "#1DB954",
        fontSize: "20px",
        fontFamily: "'Helvetica Neue', sans-serif",
      }}>
        🎵 데이터 불러오는 중...
      </div>
    );
  }

  // 데이터 준비 완료 → 대시보드
  return <Dashboard topArtists={topArtists} topTracks={topTracks} />;
}

export default App;