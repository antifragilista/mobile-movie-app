# Custom Hook 완전 이해하기

---

## 1단계: Hook이 뭔지부터

React에는 내장 Hook이 있습니다:

```tsx
useState(); // 상태 관리
useEffect(); // 사이드 이펙트 처리
useRef(); // DOM 참조
```

이 Hook들은 **컴포넌트 안에서만 쓸 수 있는 특별한 함수**입니다. 일반 함수와 달리 React의 렌더링 사이클에 연결되어 있어서, 값이 바뀌면 화면이 자동으로 업데이트됩니다.

---

## 2단계: 문제 상황 이해하기

영화 목록 화면과 검색 화면, 두 곳에서 API를 호출한다고 가정합니다.

**Custom Hook 없이:**

```tsx
// 홈 화면
const HomeScreen = () => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    setLoading(true);
    fetchMovies({ query: "" })
      .then((result) => setData(result))
      .catch((err) => setError(err))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <Text>로딩 중...</Text>;
  if (error) return <Text>에러 발생</Text>;
  return <MovieList data={data} />;
};

// 검색 화면 → 완전히 같은 로직이 또 등장
const SearchScreen = () => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    setLoading(true);
    fetchMovies({ query: "avengers" })
      .then((result) => setData(result))
      .catch((err) => setError(err))
      .finally(() => setLoading(false));
  }, []);
  // ...
};
```

**빨간 신호:** `useState` 3개 + `useEffect` 패턴이 화면마다 복붙됩니다.

---

## 3단계: Custom Hook으로 해결

반복되는 로직을 함수로 뽑아냅니다. 이게 Custom Hook입니다.

```tsx
// useFetch.ts
const useFetch = (fetchFunction) => {
  // 반복되던 코드를 여기 한 곳에 모음
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    setLoading(true);
    fetchFunction()
      .then((result) => setData(result))
      .catch((err) => setError(err))
      .finally(() => setLoading(false));
  }, []);

  return { data, loading, error }; // 결과를 돌려줌
};
```

이제 각 화면은 이렇게 줄어듭니다:

```tsx
// 홈 화면
const HomeScreen = () => {
  const { data, loading, error } = useFetch(() => fetchMovies({ query: "" }));
  // 끝. 3줄짜리 useState + useEffect가 1줄로 압축됨
};

// 검색 화면
const SearchScreen = () => {
  const { data, loading, error } = useFetch(() =>
    fetchMovies({ query: "avengers" }),
  );
  // 끝.
};
```

---

## 4단계: 이 프로젝트의 useFetch 흐름

```
컴포넌트가 useFetch 호출
        │
        ▼
useFetch 내부 실행
  ┌─────────────────────────────────┐
  │ 1. data = null                  │
  │    loading = false              │
  │    error = null   (초기 상태)   │
  │                                 │
  │ 2. autoFetch=true 이면          │
  │    → fetchData() 자동 실행      │
  │                                 │
  │ 3. fetchData() 실행 중          │
  │    loading = true ──────────────┼──→ 화면에 로딩 스피너 표시
  │                                 │
  │ 4-A. 성공                       │
  │    data = 결과값 ───────────────┼──→ 화면에 데이터 표시
  │    loading = false              │
  │                                 │
  │ 4-B. 실패                       │
  │    error = Error 객체 ──────────┼──→ 화면에 에러 메시지 표시
  │    loading = false              │
  └─────────────────────────────────┘
        │
        ▼
{ data, loading, error, refetch, reset } 반환
```

---

## 5단계: 일반 함수 vs Custom Hook 차이

|                  | 일반 함수   | Custom Hook            |
| ---------------- | ----------- | ---------------------- |
| 이름 규칙        | 자유        | 반드시 `use`로 시작    |
| `useState` 사용  | 불가        | 가능                   |
| `useEffect` 사용 | 불가        | 가능                   |
| 반환값           | 어떤 값이든 | 어떤 값이든            |
| 호출 위치        | 어디서든    | 컴포넌트/Hook 최상위만 |

**`use`로 시작해야 하는 이유:** React가 이 함수를 Hook으로 인식해서, 내부의 `useState`/`useEffect` 등을 올바르게 추적할 수 있게 됩니다. `use`가 없으면 React 규칙 위반 에러가 납니다.

---

## 핵심 한 줄 요약

> **Custom Hook = 여러 컴포넌트에서 반복되는 `useState` + `useEffect` 조합을 함수 하나로 묶어 재사용하는 것**

이 프로젝트의 `useFetch`는 "API 호출할 때마다 loading/error/data 상태를 매번 직접 관리하지 않아도 되게" 만들어주는 Custom Hook입니다.
