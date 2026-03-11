# 화면(Screen) 분석

## 화면 목록

| 파일 | 경로 | 상태 |
|---|---|---|
| `app/_layout.tsx` | 루트 레이아웃 | 구현됨 |
| `app/(tabs)/_layout.tsx` | 탭바 레이아웃 | 구현됨 |
| `app/(tabs)/index.tsx` | `/` | 구현됨 |
| `app/(tabs)/search.tsx` | `/search` | 구현됨 |
| `app/(tabs)/save.tsx` | `/save` | 미구현 (플레이스홀더) |
| `app/(tabs)/profile.tsx` | `/profile` | 미구현 (플레이스홀더) |
| `app/onboarding.tsx` | `/onboarding` | 미구현 (플레이스홀더) |
| `app/movies/[id].tsx` | `/movies/:id` | 미구현 (파일 없음) |

---

## app/_layout.tsx — 루트 레이아웃

```
역할: Stack 네비게이션의 최상위 레이아웃. globals.css를 import하여 NativeWind 활성화.
```

### 등록된 스크린

| name | 실제 파일 | 상태 |
|---|---|---|
| `(tabs)` | `app/(tabs)/_layout.tsx` | 정상 |
| `movie/[id]` | ❌ 파일 없음 | ⚠️ 버그 (movies/[id]로 수정 필요) |
| `onboarding` | `app/onboarding.tsx` | 정상 |

> 모든 화면 `headerShown: false`로 헤더 숨김 처리.

---

## app/(tabs)/_layout.tsx — 탭바 레이아웃

```
역할: 하단 탭 네비게이션 구성. 4개 탭(Home, Search, Save, Profile) 관리.
      커스텀 TabIcon 컴포넌트로 선택/비선택 상태를 시각적으로 구분.
```

### TabIcon 컴포넌트

탭 아이콘 상태에 따라 다른 UI를 렌더링:

```
focused=true  → ImageBackground(highlight 이미지) + 아이콘 + 탭 이름 텍스트
focused=false → 아이콘만 표시 (회색 tintColor)
```

### 탭바 스타일

| 속성 | 값 | 설명 |
|---|---|---|
| `backgroundColor` | `#0F0D23` | 탭바 배경색 |
| `borderRadius` | `50` | 완전히 둥근 모서리 (pill 형태) |
| `marginHorizontal` | `20` | 좌우 여백으로 화면 가운데 띄움 |
| `marginBottom` | `36` | 하단 여백 |
| `height` | `52` | 탭바 높이 |
| `position` | `absolute` | 화면 위에 떠있는 형태 |
| `tabBarShowLabel` | `false` | 기본 탭 텍스트 숨김 (커스텀 아이콘에서 직접 표시) |

---

## app/(tabs)/index.tsx — 홈 화면

```
역할: 트렌딩 영화(Appwrite 기반)와 최신 영화(TMDB 기반)를 동시에 보여주는 메인 화면.
```

### 데이터 패칭

```tsx
// 트렌딩 영화: Appwrite TablesDB에서 검색 횟수 상위 5개
const { data: trendingMovies, loading: trendingLoading, error: trendingError }
  = useFetch(() => getTrendingMovies());

// 최신 영화: TMDB /discover/movie (인기순)
const { data: movies, loading: moviesLoading, error: moviesError }
  = useFetch(() => fetchMovies({ query: "" }));
```

### 렌더링 흐름

```
trendingLoading || moviesLoading
    → ActivityIndicator (로딩 스피너)

trendingError || moviesError
    → 에러 메시지 텍스트

정상
    → SearchBar (탭하면 /search 화면으로 이동)
    → Trending Movies 섹션 (가로 스크롤 FlatList, TrendingCard)
    → Latest Movies 섹션 (3열 그리드 FlatList, MovieCard)
```

### 레이아웃 구조

```
View (bg-primary, flex-1)
├── Image (배경 이미지, absolute)
└── ScrollView (flex-1, px-5)
    └── Image (로고)
    └── [로딩/에러/정상 분기]
        └── View
            ├── SearchBar
            ├── Trending Movies
            │   └── FlatList (horizontal) → TrendingCard
            └── Latest Movies
                └── FlatList (numColumns=3) → MovieCard
```

### 주요 특징

- `ScrollView` 안에 `FlatList`를 넣는 패턴 → `FlatList`에 `scrollEnabled={false}` 설정
- 두 API 동시 로딩 → 둘 다 완료될 때까지 스피너 표시
- SearchBar는 여기서 입력을 받지 않고 탭 시 `/search`로 이동하는 역할만 함

---

## app/(tabs)/search.tsx — 검색 화면

```
역할: 영화 실시간 검색 화면. 사용자 입력에 따라 500ms 디바운스 후 TMDB 검색 실행.
     검색 결과가 있을 경우 Appwrite에 검색 카운트 저장.
```

### 상태 관리

```tsx
const [searchQuery, setSearchQuery] = useState("");  // 현재 검색어

const { data: movies, loading, error, refetch: loadMovies, reset }
  = useFetch(() => fetchMovies({ query: searchQuery }), false);
  // autoFetch=false: 자동 실행 안 함, 수동으로 loadMovies() 호출
```

### 검색 디바운스 로직

```tsx
useEffect(() => {
  const timeoutId = setTimeout(async () => {
    if (searchQuery.trim()) {
      await loadMovies();                          // TMDB 검색 실행
      if (movies?.length > 0) {
        await updateSearchCount(searchQuery, movies[0]);  // Appwrite 카운트 저장
      }
    } else {
      reset();                                     // 검색어 없으면 결과 초기화
    }
  }, 500);                                         // 500ms 대기

  return () => clearTimeout(timeoutId);            // 이전 타이머 취소
}, [searchQuery]);
```

> 디바운스: 사용자가 타이핑을 멈춘 후 500ms 뒤에 API 요청. 타이핑 중 불필요한 API 호출 방지.

### 렌더링 구조

FlatList 하나로 전체 화면을 구성 (ScrollView 없음):

```
FlatList (numColumns=3)
├── ListHeaderComponent
│   ├── 로고 이미지
│   ├── SearchBar (실제 입력 받음, onChangeText=handleSearch)
│   ├── ActivityIndicator (loading 중)
│   ├── 에러 텍스트
│   └── "Search Results for {searchQuery}" 텍스트
├── renderItem → MovieCard
└── ListEmptyComponent
    ├── 검색어 있고 결과 없음 → "No movies found"
    └── 검색어 없음 → "Start typing to search for movies"
```

### index.tsx와의 SearchBar 사용 차이

| | index.tsx | search.tsx |
|---|---|---|
| `onPress` | router.push("/search") | 없음 |
| `onChangeText` | 없음 | handleSearch |
| `value` | 없음 | searchQuery |
| 역할 | 검색 화면 진입용 버튼 | 실제 검색 입력창 |

---

## app/(tabs)/save.tsx — 저장 화면 (미구현)

```
역할: 저장된 영화 목록 화면 (현재 플레이스홀더 상태)
```

- Save 아이콘 + "Save" 텍스트만 표시
- 실제 기능 미구현

---

## app/(tabs)/profile.tsx — 프로필 화면 (미구현)

```
역할: 사용자 프로필 화면 (현재 플레이스홀더 상태)
```

- Person 아이콘 + "Profile" 텍스트만 표시
- 실제 기능 미구현

---

## app/onboarding.tsx — 온보딩 화면 (미구현)

```
역할: 앱 최초 실행 시 보여주는 온보딩 화면 (현재 플레이스홀더 상태)
```

- "Onboarding" 텍스트만 표시
- accent 색상(#AB8BFF)으로 텍스트 표시
- 실제 기능 미구현

---

## app/movies/[id].tsx — 영화 상세 화면 (미구현)

```
역할: 특정 영화의 상세 정보 화면
```

> ⚠️ 현재 파일 자체가 존재하지 않음.
> `MovieCard`, `TrendingCard`에서 `/movie/${id}`로 링크 중이나 실제 경로는 `/movies/${id}`.
> `app/_layout.tsx`에도 `name="movie/[id]"`로 잘못 등록되어 있음.
> 수정 필요 사항:
> 1. `app/movies/[id].tsx` 파일 생성
> 2. `_layout.tsx`에서 `name="movie/[id]"` → `name="movies/[id]"` 수정
> 3. `MovieCard.tsx`, `TrendingCard.tsx`에서 `/movie/${id}` → `/movies/${id}` 수정
