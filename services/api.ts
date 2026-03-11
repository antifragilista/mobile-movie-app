export const TMDB_CONFIG = {
  BASE_URL: "https://api.themoviedb.org/3",
  API_KEY: process.env.EXPO_PUBLIC_MOVIE_API_KEY,
  headers: {
    accept: "application/json",
    Authorization: `Bearer ${process.env.EXPO_PUBLIC_MOVIE_API_KEY}`,
  },
};

export const fetchMovies = async ({
  query,
}: {
  query: string;
}): Promise<Movie[]> => {
  const endpoint = query
    ? `${TMDB_CONFIG.BASE_URL}/search/movie?query=${encodeURIComponent(query)}`
    : `${TMDB_CONFIG.BASE_URL}/discover/movie?sort_by=popularity.desc`;

  const response = await fetch(endpoint, {
    method: "GET",
    headers: TMDB_CONFIG.headers,
  });

  if (!response.ok) {
    throw new Error(`Failed to fetch movies: ${response.statusText}`);
  }

  const data = await response.json();
  return data.results;
};

export const fetchMovieDetails = async (
  movieId: string
): Promise<MovieDetails> => {
  try {
    const response = await fetch(
      `${TMDB_CONFIG.BASE_URL}/movie/${movieId}?api_key=${TMDB_CONFIG.API_KEY}`,
      {
        method: "GET",
        headers: TMDB_CONFIG.headers,
      }
    );

    if (!response.ok) {
      throw new Error(`Failed to fetch movie details: ${response.statusText}`);
    }

  const data = await response.json();
  return data;
  } catch (error) {
    console.error("Error fetching movie details:", error);
    throw error;
  }
};

/*
 * ============================================================
 * api.ts 분석
 * ============================================================
 *
 * [역할]
 * TMDB(The Movie Database) REST API와 통신하는 함수 모음.
 * 환경변수로 API 키를 관리하고, 영화 목록/상세 데이터를 가져오는 책임을 가짐.
 *
 * [TMDB_CONFIG]
 * API 공통 설정을 객체로 관리
 *   - BASE_URL  : TMDB API v3 기본 URL
 *   - API_KEY   : .env의 EXPO_PUBLIC_MOVIE_API_KEY 값 (환경변수)
 *   - headers   : 모든 요청에 공통으로 사용하는 HTTP 헤더
 *                 Authorization에 Bearer 토큰 방식으로 API 키 전달
 *
 * [fetchMovies({ query })]
 * 영화 목록을 가져오는 비동기 함수. 반환 타입: Promise<Movie[]>
 *   - query가 있을 때  → /search/movie   : 검색어로 영화 검색
 *   - query가 없을 때  → /discover/movie : 인기순(popularity.desc)으로 전체 목록
 *   - encodeURIComponent(query) : 한글/특수문자가 포함된 검색어를 URL 안전 문자열로 인코딩
 *   - response.ok가 false이면 에러를 throw (4xx, 5xx 응답 처리)
 *   - 응답 JSON의 results 배열만 반환
 *
 * [fetchMovieDetails(movieId)]
 * 특정 영화의 상세 정보를 가져오는 비동기 함수. 반환 타입: Promise<MovieDetails>
 *   - URL에 api_key 쿼리 파라미터와 headers의 Authorization 토큰 둘 다 사용 중
 *   - try/catch로 에러를 콘솔에 출력하고 다시 throw하여 호출부에서도 처리 가능하게 함
 *
 * [환경변수 사용 이유]
 * API 키를 코드에 직접 작성하면 git에 노출될 위험이 있으므로
 * EXPO_PUBLIC_ 접두사가 붙은 환경변수로 .env 파일에서 관리
 * ============================================================
 */
