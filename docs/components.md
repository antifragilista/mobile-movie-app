# 컴포넌트(Component) 분석

## 컴포넌트 목록

| 파일 | 용도 |
|---|---|
| `components/SearchBar.tsx` | 검색창 UI |
| `components/MovieCard.tsx` | 영화 카드 (그리드 목록용) |
| `components/TrendingCard.tsx` | 트렌딩 영화 카드 (가로 스크롤용) |

---

## SearchBar.tsx

```
역할: 검색 아이콘 + 텍스트 입력창으로 구성된 재사용 가능한 검색창 컴포넌트.
     index.tsx에서는 버튼 역할, search.tsx에서는 실제 입력창 역할로 사용됨.
```

### Props

| 이름 | 타입 | 필수 | 설명 |
|---|---|---|---|
| `placeholder` | `string` | ✅ | 입력창 안내 텍스트 |
| `value` | `string` | ❌ | 현재 입력값 (controlled input) |
| `onChangeText` | `(text: string) => void` | ❌ | 텍스트 변경 시 콜백 |
| `onPress` | `() => void` | ❌ | 입력창 탭 시 콜백 |

### 레이아웃 구조

```
View (컨테이너)
├── Image  (검색 아이콘 - assets/icons/search.png)
└── TextInput (텍스트 입력창)
```

### 스타일

| 요소 | 클래스/속성 | 설명 |
|---|---|---|
| View | `flex-row` | 가로 배치 |
| View | `items-center` | 세로 중앙 정렬 |
| View | `bg-dark-200` | 배경색 #0f0d23 |
| View | `rounded-full` | 완전 원형 테두리 (pill) |
| View | `px-5 py-4` | 좌우 20px, 상하 16px padding |
| Image | `w-5 h-5` | 20×20px |
| Image | `tintColor="#AB8BFF"` | 아이콘을 accent 보라색으로 칠함 |
| TextInput | `flex-1` | 남은 가로 공간 모두 차지 |
| TextInput | `text-white` | 입력 텍스트 흰색 |
| TextInput | `placeholderTextColor="#A8B5DB"` | placeholder 연한 회색/파란색 |

### tintColor 개념

React Native `Image`의 전용 속성. 불투명 픽셀을 지정 색상으로 교체.
단색 PNG 아이콘에 동적으로 색상을 입힐 때 사용.

### 사용 예시

```tsx
// index.tsx: 버튼 역할 (탭 시 검색 화면으로 이동)
<SearchBar
  onPress={() => router.push("/search")}
  placeholder="Search for a movie"
/>

// search.tsx: 실제 입력창
<SearchBar
  placeholder="Search for a movie"
  value={searchQuery}
  onChangeText={handleSearch}
/>
```

---

## MovieCard.tsx

```
역할: 영화 한 편의 정보를 카드 형태로 표시하는 컴포넌트.
     홈 화면(Latest Movies)과 검색 화면 결과 목록에서 3열 그리드로 사용됨.
```

### Props (Movie 인터페이스 일부)

| 이름 | 타입 | 설명 |
|---|---|---|
| `id` | `number` | 영화 ID (상세 화면 링크용) |
| `poster_path` | `string` | TMDB 포스터 이미지 경로 |
| `title` | `string` | 영화 제목 |
| `vote_average` | `number` | TMDB 평점 (0~10) |
| `release_date` | `string` | 개봉일 (YYYY-MM-DD) |

### 레이아웃 구조

```
Link (href="/movie/{id}")
└── TouchableOpacity (w-[30%])
    ├── Image (포스터 이미지)
    ├── Text (영화 제목)
    ├── View
    │   ├── Image (별 아이콘)
    │   └── Text (평점)
    └── View
        ├── Text (개봉 연도)
        └── Text ("Movie")
```

### 주요 로직

**포스터 이미지 URL:**
```tsx
uri: poster_path
  ? `https://image.tmdb.org/t/p/w500${poster_path}`
  : "https://placehold.co/600x400/1a1a1a/FFFFFF.png"  // 이미지 없을 때 대체
```

**평점 변환:**
```tsx
Math.round(vote_average / 2)  // TMDB 10점 만점 → 5점 만점으로 변환
```

**개봉 연도 추출:**
```tsx
release_date?.split("-")[0]   // "2023-05-12" → "2023"
```

### 알려진 버그

```tsx
<Link href={`/movie/${id}`} asChild>  // ⚠️ 잘못된 경로
```
실제 라우트는 `/movies/${id}`이나 `/movie/${id}`로 링크 중. 수정 필요.

---

## TrendingCard.tsx

```
역할: Appwrite에서 가져온 트렌딩 영화를 표시하는 카드 컴포넌트.
     홈 화면에서 가로 스크롤 FlatList 안에서 사용됨.
     순위 번호를 그라디언트 마스크로 표시하는 시각적 특징이 있음.
```

### Props (TrendingCardProps 인터페이스)

| 이름 | 타입 | 설명 |
|---|---|---|
| `movie` | `TrendingMovie` | 트렌딩 영화 데이터 |
| `index` | `number` | 순위 (0부터 시작) |

### TrendingMovie 구조

```typescript
interface TrendingMovie {
  searchTerm: string;   // 검색어
  movie_id: number;     // 영화 ID
  title: string;        // 영화 제목
  count: number;        // 검색 횟수
  poster_url: string;   // 포스터 이미지 전체 URL (TMDB)
}
```

> MovieCard는 `poster_path`(경로만)를 받지만, TrendingCard는 Appwrite에 저장된 `poster_url`(전체 URL)을 받음.

### 레이아웃 구조

```
Link (href="/movie/{movie_id}")
└── TouchableOpacity (w-32)
    ├── Image (포스터 이미지, w-32 h-48)
    ├── View (순위 번호 컨테이너, absolute)
    │   └── MaskedView
    │       ├── maskElement: Text (순위 번호, 6xl)
    │       └── Image (rankingGradient 이미지)
    └── Text (영화 제목, numberOfLines=2)
```

### MaskedView를 이용한 그라디언트 순위 번호

```
MaskedView 동작 원리:
  maskElement(Text)의 모양대로 Image를 잘라내어 표시
  → 숫자 모양으로 그라디언트 이미지가 보임
  → "1", "2", "3" 숫자가 그라디언트 색상으로 표시되는 효과
```

### 알려진 버그

```tsx
<Link href={`/movie/${movie_id}`} asChild>  // ⚠️ 잘못된 경로
```
MovieCard와 동일하게 `/movie/`로 링크 중. `/movies/`로 수정 필요.

---

## 컴포넌트 비교: MovieCard vs TrendingCard

| 항목 | MovieCard | TrendingCard |
|---|---|---|
| 데이터 출처 | TMDB API | Appwrite TablesDB |
| 포스터 데이터 | `poster_path` (경로) | `poster_url` (전체 URL) |
| 사용 위치 | 그리드 목록 (3열) | 가로 스크롤 목록 |
| 카드 너비 | `w-[30%]` | `w-32` (128px) |
| 포스터 크기 | `w-full h-52` | `w-32 h-48` |
| 순위 표시 | ❌ | ✅ (그라디언트 숫자) |
| 평점 표시 | ✅ | ❌ |
| 개봉 연도 | ✅ | ❌ |
