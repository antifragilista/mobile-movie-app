# 서비스(Service) 분석

## 서비스 목록

| 파일 | 역할 |
|---|---|
| `services/api.ts` | TMDB REST API 통신 |
| `services/appwrite.ts` | Appwrite TablesDB 통신 |
| `services/usefetch.ts` | 데이터 패칭 Custom Hook |

---

## services/api.ts — TMDB API

```
역할: TMDB(The Movie Database) REST API와 통신하는 함수 모음.
     환경변수로 API 키를 관리하고, 영화 목록/상세 데이터를 가져옴.
```

### TMDB_CONFIG

```typescript
export const TMDB_CONFIG = {
  BASE_URL: "https://api.themoviedb.org/3",
  API_KEY: process.env.EXPO_PUBLIC_MOVIE_API_KEY,
  headers: {
    accept: "application/json",
    Authorization: `Bearer ${process.env.EXPO_PUBLIC_MOVIE_API_KEY}`,
  },
};
```

모든 API 요청에 공통으로 사용하는 설정을 객체로 분리. `Authorization`에 Bearer 토큰 방식 사용.

---

### fetchMovies({ query })

```typescript
export const fetchMovies = async ({ query }: { query: string }): Promise<Movie[]>
```

| 조건 | 호출 엔드포인트 | 설명 |
|---|---|---|
| `query` 있음 | `/search/movie?query={query}` | 검색어로 영화 검색 |
| `query` 없음 | `/discover/movie?sort_by=popularity.desc` | 인기순 전체 목록 |

**핵심 처리:**
- `encodeURIComponent(query)`: 한글/특수문자를 URL 안전 문자열로 인코딩
- `response.ok` 체크: 4xx, 5xx 응답 시 에러 throw
- `data.results` 배열만 반환 (TMDB 응답 구조: `{ results: Movie[] }`)

---

### fetchMovieDetails(movieId)

```typescript
export const fetchMovieDetails = async (movieId: string): Promise<MovieDetails>
```

- URL: `/movie/${movieId}?api_key=${API_KEY}`
- `try/catch`로 에러를 콘솔 출력 후 다시 throw → 호출부에서도 처리 가능
- 반환 타입 `MovieDetails`는 TMDB 영화 상세 응답 전체 구조

---

## services/appwrite.ts — Appwrite TablesDB

```
역할: Appwrite BaaS(Backend as a Service)와 통신하는 함수 모음.
     사용자 검색 횟수를 TablesDB에 기록하고, 인기 검색어 기반 트렌딩 영화를 조회함.
```

### 초기 설정

```typescript
import { Client, TablesDB, ID, Query } from "react-native-appwrite";

const DATABASE_ID = process.env.EXPO_PUBLIC_APPWRITE_DATABASE_ID!;
const TABLE_ID = process.env.EXPO_PUBLIC_APPWRITE_TABLE_ID!;

const client = new Client()
  .setEndpoint("https://cloud.appwrite.io/v1")
  .setProject(process.env.EXPO_PUBLIC_APPWRITE_PROJECT_ID!);

const tablesDB = new TablesDB(client);
```

- `!` (Non-null assertion): 환경변수가 반드시 존재한다고 TypeScript에 보장
- `TablesDB`: 2025.08 Appwrite에서 도입한 신규 API. 구 `Databases`를 대체.

---

### Databases API → TablesDB API 변경 내역

| 구분 | 기존 (Databases) | 현재 (TablesDB) |
|---|---|---|
| import | `Databases` | `TablesDB` |
| 인스턴스 | `new Databases(client)` | `new TablesDB(client)` |
| 목록 조회 | `listDocuments(id, id, [])` | `listRows({ databaseId, tableId, queries })` |
| 카운트 증가 | `updateDocument(...)` + `count+1` | `incrementRowColumn(...)` |
| 생성 | `createDocument(...)` | `createRow(...)` |
| 결과 접근 | `result.documents` | `result.rows` |
| 인자 방식 | 위치 인수 | 객체 인수 (named parameters) |

---

### updateSearchCount(query, movie)

```typescript
export const updateSearchCount = async (query: string, movie: Movie): Promise<void>
```

검색어가 검색될 때마다 카운트를 누적 저장하는 함수.

**흐름:**

```
listRows({ queries: [Query.equal("searchTerm", query)] })
    │
    ├── rows.length > 0 (이미 존재)
    │   └── incrementRowColumn({ column: "count", value: 1 })
    │       → 원자적(atomic) 카운트 증가 (동시성 안전)
    │
    └── rows.length === 0 (처음 검색)
        └── createRow({ rowId: ID.unique(), data: {
              searchTerm, movie_id, title, count: 1, poster_url
            }})
```

> `incrementRowColumn` 사용 이유: 기존 `count + 1` 방식은 여러 사용자가 동시에 같은 검색어를 검색할 때 카운트가 누락될 수 있음(경쟁 조건). `incrementRowColumn`은 서버 측에서 원자적으로 증가시켜 이 문제 해결.

---

### getTrendingMovies()

```typescript
export const getTrendingMovies = async (): Promise<TrendingMovie[] | undefined>
```

검색 횟수 상위 5개 영화를 반환하는 함수.

```typescript
const result = await tablesDB.listRows({
  databaseId: DATABASE_ID,
  tableId: TABLE_ID,
  queries: [Query.limit(5), Query.orderDesc("count")],
});

return result.rows as unknown as TrendingMovie[];
```

- `Query.limit(5)`: 최대 5개만 조회
- `Query.orderDesc("count")`: count 내림차순 정렬 (가장 많이 검색된 순)
- `as unknown as TrendingMovie[]`: Appwrite Row 타입을 커스텀 타입으로 강제 변환
- 에러 시 `undefined` 반환 (throw 없이 방어적 처리)

---

## services/usefetch.ts — Custom Hook

```
역할: 비동기 데이터 패칭의 공통 로직(로딩/에러/데이터 상태 관리)을
     재사용 가능한 Custom Hook으로 추상화.
     어떤 비동기 함수든 주입받아 처리 가능한 제네릭 구조.
```

### 시그니처

```typescript
const useFetch = <T>(
  fetchFunction: () => Promise<T>,
  autoFetch: boolean = true
) => { ... }
```

- `<T>`: 어떤 타입의 데이터든 처리 가능한 제네릭 타입
- `fetchFunction`: 실행할 비동기 함수 주입 (의존성 역전)
- `autoFetch`: true이면 마운트 시 자동 실행 (기본 true)

### 내부 상태

```typescript
const [data, setData]       = useState<T | null>(null);   // 결과 데이터
const [loading, setLoading] = useState(false);             // 로딩 여부
const [error, setError]     = useState<Error | null>(null);// 에러 객체
```

### fetchData 실행 흐름

```
1. setLoading(true), setError(null)
2. await fetchFunction()
3-A. 성공 → setData(result)
3-B. 실패 → setError(err instanceof Error ? err : new Error("..."))
4. finally → setLoading(false)
```

### 반환값

```typescript
return { data, loading, error, refetch: fetchData, reset };
```

| 반환 | 타입 | 설명 |
|---|---|---|
| `data` | `T \| null` | 패칭 결과 데이터 |
| `loading` | `boolean` | 패칭 진행 중 여부 |
| `error` | `Error \| null` | 에러 발생 시 Error 객체 |
| `refetch` | `() => Promise<void>` | 수동으로 다시 불러오기 |
| `reset` | `() => void` | 모든 상태 초기값으로 초기화 |

### useEffect

```typescript
useEffect(() => {
  if (autoFetch) {
    fetchData();
  }
}, []);  // 의존성 배열이 []이므로 마운트 시 1회만 실행
```

### 사용 예시

```typescript
// autoFetch=true (기본): 마운트 시 자동 실행
const { data: movies, loading, error } =
  useFetch(() => fetchMovies({ query: "" }));

// autoFetch=false: 수동 실행
const { data, loading, refetch, reset } =
  useFetch(() => fetchMovies({ query: searchQuery }), false);

// 수동 실행
await refetch();   // 다시 API 호출
reset();           // 상태 초기화
```

---

## 서비스 간 관계

```
컴포넌트 (index.tsx, search.tsx)
    │
    ├── useFetch(Custom Hook)
    │       │
    │       ├── fetchMovies()        → TMDB /discover or /search
    │       ├── fetchMovieDetails()  → TMDB /movie/{id}
    │       └── getTrendingMovies()  → Appwrite TablesDB listRows
    │
    └── updateSearchCount()          → Appwrite TablesDB listRows + incrementRowColumn/createRow
```
