// app/index.js
import { View, Button, Alert, Linking, Platform } from "react-native";
import { useRouter } from "expo-router";
export default function HomePage() {
  const router = useRouter();

  const turnEmoji = async (): Promise<void> => {
    router.push("/videoPlayer");
  };
  return (
    <View className="flex-1 items-center justify-center bg-gray-100">
      <Button title="点击播放视频" onPress={turnEmoji} />
    </View>
  );
}
