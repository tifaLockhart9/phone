// app/index.js
import { View, Button, Alert, Linking, Platform } from "react-native";
import { useRouter } from "expo-router";
export default function HomePage() {
  const router = useRouter();

  const turnEmoji = async (): Promise<void> => {
    router.push("/videoPlayer");
  };
  const goToTest = () => {
    router.push("/testVideo");
  };

  return (
    <View className="flex-1 items-center justify-center bg-gray-100 gap-4">
      <Button title="完整视频播放器" onPress={turnEmoji} />
      <Button title="测试简单播放器" onPress={goToTest} />
    </View>
  );
}
