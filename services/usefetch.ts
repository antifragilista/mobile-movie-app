import { useState, useEffect } from "react";

const useFetch = <T>(fetchFunction: () => Promise<T>, autoFetch = true) => {
  const [data, setData] = useState<T | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<Error | null>(null);

  const fetchData = async () => {
    try {
      setLoading(true);
      setError(null);

      const result = await fetchFunction();
      setData(result);
    } catch (err) {
      setError(
        err instanceof Error ? err : new Error("An unknown error occurred")
      );
    } finally {
      setLoading(false);
    }
  };

  const reset = () => {
    setData(null);
    setError(null);
    setLoading(false);
  };

  useEffect(() => {
    if (autoFetch) {
      fetchData();
    }
  }, []);

  return { data, loading, error, refetch: fetchData, reset };
};

export default useFetch;

/*
 * ============================================================
 * useFetch.ts 분석 (Custom Hook)
 * ============================================================
 *
 * [역할]
 * 비동기 데이터 패칭의 공통 로직(로딩/에러/데이터 상태 관리)을
 * 재사용 가능한 Custom Hook으로 추상화한 파일.
 *
 * [제네릭 타입 <T>]
 * 어떤 타입의 데이터든 처리할 수 있도록 제네릭으로 설계됨
 * 예) useFetch<Movie[]>(...)  → data의 타입이 Movie[] | null
 *     useFetch<MovieDetails>(...)  → data의 타입이 MovieDetails | null
 *
 * [파라미터]
 * - fetchFunction (필수) : 실행할 비동기 함수. () => Promise<T> 형태
 * - autoFetch     (선택) : true이면 컴포넌트 마운트 시 자동 실행. 기본값 true
 *
 * [내부 상태 (useState)]
 * - data    : 패칭 성공 시 결과 데이터. 초기값 null
 * - loading : 패칭 진행 중 여부. 초기값 false
 * - error   : 패칭 실패 시 Error 객체. 초기값 null
 *
 * [fetchData 함수 흐름]
 * 1. loading = true, error = null 로 초기화
 * 2. fetchFunction() 실행
 * 3. 성공 → data에 결과 저장
 * 4. 실패 → error에 Error 객체 저장 (Error가 아닌 값도 Error로 감싸서 통일)
 * 5. finally → 성공/실패 무관하게 loading = false
 *
 * [reset 함수]
 * data, error, loading을 모두 초기값으로 되돌림
 * 검색어 초기화 등의 상황에서 사용
 *
 * [useEffect]
 * autoFetch가 true일 때 컴포넌트 마운트 시 fetchData를 자동 실행
 * 의존성 배열이 []이므로 최초 1회만 실행
 *
 * [반환값]
 * { data, loading, error, refetch, reset }
 *   - refetch : 수동으로 데이터를 다시 불러올 때 사용 (fetchData 함수 자체)
 *   - reset   : 상태를 초기화할 때 사용
 *
 * [사용 예시]
 * const { data, loading, error, refetch } = useFetch<Movie[]>(
 *   () => fetchMovies({ query: "avengers" })
 * );
 * ============================================================
 */
