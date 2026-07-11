const KAKAO_REST_API_KEY = process.env.EXPO_PUBLIC_KAKAO_REST_API_KEY;

export const searchAddressToCoords = async (address) => {
  if (!KAKAO_REST_API_KEY) {
    throw new Error("EXPO_PUBLIC_KAKAO_REST_API_KEY is not configured.");
  }

  const query = encodeURIComponent(address);
  const res = await fetch(
    `https://dapi.kakao.com/v2/local/search/address.json?query=${query}`,
    {
      headers: {
        Authorization: `KakaoAK ${KAKAO_REST_API_KEY}`,
      },
    }
  );

  const json = await res.json();
  if (!json.documents?.length) {
    throw new Error("No Kakao address result found.");
  }

  const { x, y } = json.documents[0];
  return { latitude: parseFloat(y), longitude: parseFloat(x) };
};
