// app/index.js
import { View, Button } from "react-native";
import { useRouter } from "expo-router";
export default function HomePage() {
  const router = useRouter();
  const turnEmoji = () => {
    router.push("/emoji");
  };
  return (
    <View className="flex-1 items-center justify-center bg-gray-100">
      <Button title="点击获取QQ表情包" onPress={turnEmoji} />
    </View>
  );
}
