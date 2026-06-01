const BASE_URL = "https://api.spotify.com/v1";

// 공통 API 호출 함수 (토큰을 헤더에 담아서 요청)
async function fetchSpotify(endpoint, token) {
  const response = await fetch(`${BASE_URL}${endpoint}`, {
    headers: {
      Authorization: `Bearer ${token}`, // Spotify는 Bearer 토큰 방식 사용
    },
  });
  return response.json();
}

// 내 top 아티스트 가져오기 (최대 10개)
export async function getTopArtists(token) {
  return fetchSpotify("/me/top/artists?limit=10&time_range=medium_term", token);
  // time_range: short_term(4주) / medium_term(6개월) / long_term(전체)
}

// 내 top 트랙 가져오기 (최대 10개)
export async function getTopTracks(token) {
  return fetchSpotify("/me/top/tracks?limit=10&time_range=medium_term", token);
}

// 최근 재생 기록 가져오기 (최대 20개)
export async function getRecentlyPlayed(token) {
  return fetchSpotify("/me/player/recently-played?limit=20", token);
}