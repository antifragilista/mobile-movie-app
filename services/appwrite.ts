import { Client, ID, Query, TablesDB } from "react-native-appwrite";

const DATABASE_ID = process.env.EXPO_PUBLIC_APPWRITE_DATABASE_ID!;
const TABLE_ID = process.env.EXPO_PUBLIC_APPWRITE_TABLE_ID!;

const client = new Client()
  // .setEndpoint("https://cloud.appwrite.io/v1")
  .setEndpoint("https://nyc.cloud.appwrite.io/v1")
  .setProject(process.env.EXPO_PUBLIC_APPWRITE_PROJECT_ID!);

const tablesDB = new TablesDB(client);

export const updateSearchCount = async (query: string, movie: Movie) => {
  try {
    const result = await tablesDB.listRows({
      databaseId: DATABASE_ID,
      tableId: TABLE_ID,
      queries: [Query.equal("searchTerm", query)],
    });

    if (result.rows.length > 0) {
      const existingRow = result.rows[0];
      await tablesDB.incrementRowColumn({
        databaseId: DATABASE_ID,
        tableId: TABLE_ID,
        rowId: existingRow.$id,
        column: "count",
        value: 1,
      });
    } else {
      await tablesDB.createRow({
        databaseId: DATABASE_ID,
        tableId: TABLE_ID,
        rowId: ID.unique(),
        data: {
          searchTerm: query,
          movie_id: movie.id,
          title: movie.title,
          count: 1,
          poster_url: `https://image.tmdb.org/t/p/w500${movie.poster_path}`,
        },
      });
    }
  } catch (error) {
    console.error("Error updating search count:", error);
    throw error;
  }
};

export const getTrendingMovies = async (): Promise<
  TrendingMovie[] | undefined
> => {
  const TARGET = 5;
  const PAGE_SIZE = 20;

  try {
    const seen = new Set<number>();
    const deduplicated: any[] = [];
    let offset = 0;

    while (deduplicated.length < TARGET) {
      const result = await tablesDB.listRows({
        databaseId: DATABASE_ID,
        tableId: TABLE_ID,
        queries: [
          Query.limit(PAGE_SIZE),
          Query.offset(offset),
          Query.orderDesc("count"),
        ],
      });

      // 더 이상 가져올 데이터가 없으면 중단
      if (result.rows.length === 0) break;

      // count 내림차순이므로 movie_id 첫 등장 = 가장 높은 count
      for (const row of result.rows as any[]) {
        if (!seen.has(row.movie_id)) {
          seen.add(row.movie_id);
          deduplicated.push(row);
          if (deduplicated.length === TARGET) break;
        }
      }

      offset += PAGE_SIZE;
    }

    return deduplicated as unknown as TrendingMovie[];
  } catch (error) {
    console.error(error);
    return undefined;
  }
};

/*
 * ============================================================
 * appwrite.ts 분석
 * ============================================================
 *
 * [역할]
 * Appwrite BaaS(Backend as a Service)와 통신하는 함수 모음.
 * 사용자의 검색 횟수를 DB에 기록하고, 인기 검색어 기반 트렌딩 영화를 조회함.
 *
 * [Appwrite란?]
 * Firebase와 유사한 오픈소스 BaaS. 별도 서버 없이
 * 데이터베이스, 인증, 스토리지 등을 SDK로 사용 가능.
 *
 * [초기 설정]
 * - Client    : Appwrite 서버 연결 설정 (endpoint + projectId)
 * - TablesDB  : 구 Databases를 대체하는 신규 API (2025.08 도입)
 * - DATABASE_ID, TABLE_ID : .env 환경변수로 관리 (구 COLLECTION_ID → TABLE_ID 로 명칭 변경)
 * - ! (Non-null assertion) : 환경변수가 반드시 존재한다고 TypeScript에 보장
 *
 * [Databases API vs TablesDB API 변경 사항]
 * - Databases → TablesDB
 * - listDocuments(id, id, []) → listRows({ databaseId, tableId, queries })  : 인자가 객체 방식으로 변경
 * - updateDocument(...) count+1 → incrementRowColumn(...) : 카운트 증가 전용 API로 대체
 * - createDocument(...) → createRow(...)
 * - result.documents → result.rows
 *
 * [updateSearchCount(query, movie)]
 * 검색어가 검색될 때마다 카운트를 누적 저장하는 함수
 *   - listRows로 searchTerm이 query와 일치하는 row 조회
 *   - 이미 존재하면 → incrementRowColumn으로 count +1 (원자적 증가, 경쟁 조건 안전)
 *   - 없으면 → createRow로 신규 row 생성, ID.unique()로 고유 ID 자동 생성
 *     저장 필드: searchTerm, movie_id, title, count:1, poster_url
 *
 * [getTrendingMovies()]
 * 검색 횟수가 높은 상위 5개 영화를 반환하는 함수. 반환 타입: Promise<TrendingMovie[] | undefined>
 *   - Query.limit(5)          : 최대 5개 row만 조회
 *   - Query.orderDesc("count"): count 기준 내림차순 정렬 (가장 많이 검색된 순)
 *   - as unknown as TrendingMovie[] : Appwrite Row 타입을 커스텀 타입으로 강제 변환
 *   - 에러 발생 시 undefined 반환 (throw 없이 방어적으로 처리)
 * ============================================================
 */
