import React from "react";
import {
  BarChart, Bar, XAxis, YAxis, Tooltip,
  ResponsiveContainer, Cell
} from "recharts";

// Spotify 초록색 그라데이션 색상 배열
const COLORS = [
  "#1DB954", "#1ed760", "#17a349", "#148a3e",
  "#117233", "#0e5a28", "#0b431d", "#082b12",
  "#051407", "#020a03"
];

function Dashboard({ topArtists, topTracks }) {
  // 순위 기반 점수로 변환 (1위 = 10점, 10위 = 1점)
  const artistData = topArtists.map((artist, index) => ({
    name: artist.name,
    score: topArtists.length - index,
  }));

  const trackData = topTracks.map((track, index) => ({
    name: track.name.length > 15 ? track.name.slice(0, 15) + "…" : track.name,
    fullName: track.name,
    artist: track.artists[0].name,
    score: topTracks.length - index,
  }));

  // 커스텀 툴팁 (트랙 전체 이름 + 아티스트 표시)
  const TrackTooltip = ({ active, payload }) => {
    if (active && payload && payload.length) {
      const d = payload[0].payload;
      return (
        <div style={{
          background: "#191414", color: "#fff",
          padding: "8px 12px", borderRadius: "8px", fontSize: "13px"
        }}>
          <p style={{ margin: 0, fontWeight: "bold" }}>{d.fullName}</p>
          <p style={{ margin: 0, color: "#1DB954" }}>{d.artist}</p>
        </div>
      );
    }
    return null;
  };

  const ArtistTooltip = ({ active, payload }) => {
    if (active && payload && payload.length) {
      return (
        <div style={{
          background: "#191414", color: "#fff",
          padding: "8px 12px", borderRadius: "8px", fontSize: "13px"
        }}>
          <p style={{ margin: 0, fontWeight: "bold" }}>{payload[0].payload.name}</p>
          <p style={{ margin: 0, color: "#1DB954" }}>#{topArtists.length - payload[0].value + 1} 순위</p>
        </div>
      );
    }
    return null;
  };

  return (
    <div style={{
      padding: "40px",
      fontFamily: "'Helvetica Neue', sans-serif",
      background: "#121212",
      minHeight: "100vh",
      color: "#fff"
    }}>
      {/* 헤더 */}
      <h1 style={{ color: "#1DB954", fontSize: "28px", marginBottom: "8px" }}>
        🎵 나의 Spotify 취향 대시보드
      </h1>
      <p style={{ color: "#aaa", marginBottom: "40px" }}>
        최근 6개월간 나의 음악 취향 분석
      </p>

      {/* Top 아티스트 차트 */}
      <div style={{
        background: "#1a1a1a", borderRadius: "16px",
        padding: "24px", marginBottom: "32px"
      }}>
        <h2 style={{ color: "#fff", marginBottom: "20px" }}>🎤 Top 아티스트</h2>
        <ResponsiveContainer width="100%" height={300}>
          <BarChart data={artistData} margin={{ top: 10, right: 20, left: 0, bottom: 60 }}>
            <XAxis
              dataKey="name"
              angle={-40}
              textAnchor="end"
              interval={0}
              tick={{ fill: "#aaa", fontSize: 12 }}
            />
            <YAxis hide />
            <Tooltip content={<ArtistTooltip />} />
            <Bar dataKey="score" radius={[4, 4, 0, 0]}>
              {artistData.map((_, index) => (
                <Cell key={index} fill={COLORS[index % COLORS.length]} />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>

      {/* Top 트랙 차트 */}
      <div style={{
        background: "#1a1a1a", borderRadius: "16px",
        padding: "24px", marginBottom: "32px"
      }}>
        <h2 style={{ color: "#fff", marginBottom: "20px" }}>🎵 Top 트랙</h2>
        <ResponsiveContainer width="100%" height={300}>
          <BarChart data={trackData} margin={{ top: 10, right: 20, left: 0, bottom: 60 }}>
            <XAxis
              dataKey="name"
              angle={-40}
              textAnchor="end"
              interval={0}
              tick={{ fill: "#aaa", fontSize: 12 }}
            />
            <YAxis hide />
            <Tooltip content={<TrackTooltip />} />
            <Bar dataKey="score" radius={[4, 4, 0, 0]}>
              {trackData.map((_, index) => (
                <Cell key={index} fill={COLORS[index % COLORS.length]} />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>

      {/* Top 아티스트 & 트랙 리스트 */}
      <div style={{ display: "flex", gap: "24px" }}>
        {/* 아티스트 리스트 */}
        <div style={{
          flex: 1, background: "#1a1a1a",
          borderRadius: "16px", padding: "24px"
        }}>
          <h2 style={{ color: "#fff", marginBottom: "16px" }}>🎤 아티스트 순위</h2>
          {topArtists.map((artist, index) => (
            <div key={artist.id} style={{
              display: "flex", alignItems: "center",
              gap: "12px", padding: "8px 0",
              borderBottom: "1px solid #2a2a2a"
            }}>
              <span style={{ color: "#1DB954", fontWeight: "bold", width: "24px" }}>
                {index + 1}
              </span>
              <img
                src={artist.images?.[2]?.url || artist.images?.[0]?.url}
                alt={artist.name}
                style={{ width: "40px", height: "40px", borderRadius: "50%" }}
              />
              <span style={{ fontSize: "14px" }}>{artist.name}</span>
            </div>
          ))}
        </div>

        {/* 트랙 리스트 */}
        <div style={{
          flex: 1, background: "#1a1a1a",
          borderRadius: "16px", padding: "24px"
        }}>
          <h2 style={{ color: "#fff", marginBottom: "16px" }}>🎵 트랙 순위</h2>
          {topTracks.map((track, index) => (
            <div key={track.id} style={{
              display: "flex", alignItems: "center",
              gap: "12px", padding: "8px 0",
              borderBottom: "1px solid #2a2a2a"
            }}>
              <span style={{ color: "#1DB954", fontWeight: "bold", width: "24px" }}>
                {index + 1}
              </span>
              <img
                src={track.album.images?.[2]?.url || track.album.images?.[0]?.url}
                alt={track.name}
                style={{ width: "40px", height: "40px", borderRadius: "4px" }}
              />
              <div>
                <p style={{ margin: 0, fontSize: "14px" }}>{track.name}</p>
                <p style={{ margin: 0, fontSize: "12px", color: "#aaa" }}>
                  {track.artists[0].name}
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export default Dashboard;