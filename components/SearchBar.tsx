import { Image, TextInput, View } from "react-native";

import { icons } from "@/constants/icons";

interface Props {
  placeholder: string;
  value?: string;
  onChangeText?: (text: string) => void;
  onPress?: () => void;
}

const SearchBar = ({ placeholder, value, onChangeText, onPress }: Props) => {
  return (
    <View className="flex-row items-center bg-dark-200 rounded-full px-5 py-4">
      <Image
        source={icons.search}
        className="w-5 h-5"
        resizeMode="contain"
        tintColor="#AB8BFF"
      />
      <TextInput
        onPress={onPress}
        placeholder={placeholder}
        value={value}
        onChangeText={onChangeText}
        className="flex-1 ml-2 text-white"
        placeholderTextColor="#A8B5DB"
      />
    </View>
  );
};

export default SearchBar;

/*
 * ============================================================
 * SearchBar 컴포넌트 분석
 * ============================================================
 *
 * [역할]
 * 검색창 UI 컴포넌트. 검색 아이콘 + 텍스트 입력창으로 구성된
 * 재사용 가능한 컴포넌트.
 *
 * [Props 인터페이스]
 * - placeholder   (string,   필수) : 입력창에 표시될 안내 텍스트
 * - value         (string,   선택) : 입력창의 현재 값 (controlled input)
 * - onChangeText  (function, 선택) : 텍스트가 변경될 때 호출되는 콜백. 변경된 텍스트(string)를 인자로 받음
 * - onPress       (function, 선택) : 입력창을 눌렀을 때 호출되는 콜백
 *
 * [레이아웃 구조]
 * View (컨테이너)
 * └── Image  (검색 아이콘)
 * └── TextInput (텍스트 입력창)
 *
 * [스타일 분석]
 * View (컨테이너)
 *   - flex-row       : 자식 요소들을 가로로 배치
 *   - items-center   : 세로 방향 가운데 정렬
 *   - bg-dark-200    : 배경색 #0f0d23 (tailwind.config.js 커스텀 색상)
 *   - rounded-full   : 완전한 원형 테두리 (pill 모양)
 *   - px-5 py-4      : 좌우 padding 20px, 상하 padding 16px
 *
 * Image (검색 아이콘)
 *   - source         : icons.search → assets/icons/search.png
 *   - w-5 h-5        : 가로/세로 20px
 *   - resizeMode     : "contain" → 비율 유지하며 영역 안에 맞춤
 *   - tintColor      : 이미지의 불투명한(non-transparent) 픽셀을 지정한 색상으로 덮어씌우는 기능.
 *                      "#AB8BFF" → tailwind.config.js의 accent 색상 (보라색)
 *
 * TextInput (입력창)
 *   - flex-1         : 아이콘을 제외한 남은 가로 공간을 모두 차지
 *   - ml-2           : 아이콘과의 간격 8px
 *   - text-white     : 입력 텍스트 색상 흰색
 *   - placeholderTextColor : "#A8B5DB" → tailwind.config.js의 light-200 색상 (연한 회색/파란색)
 *
 * [사용 예시 - index.tsx]
 * <SearchBar placeholder="Search for a movie" />
 * → value, onChangeText, onPress 없이 placeholder만 전달한 비제어(uncontrolled) 형태로 사용 중
 * ============================================================
 */
