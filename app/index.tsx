// app/index.js
import { View, Button, Alert, Linking, Platform } from "react-native";
import { useRouter } from "expo-router";
import * as MediaLibrary from "expo-media-library";
export default function HomePage() {
  const router = useRouter();
  const [status, requestPermission] = MediaLibrary.usePermissions();

  const turnEmoji = async (): Promise<void> => {
    if (status?.granted) {
      router.push("/emoji");
      return;
    }

    // 尚未决定或仍可再次请求时，先尝试请求
    if (!status || status.status === "undetermined" || status.canAskAgain) {
      const res = await requestPermission();
      if (res.granted) {
        router.push("/emoji");
        return;
      }
    }

    // 无法再次请求，提示前往设置
    Alert.alert(
      "需要相册权限",
      Platform.select({
        ios: "请在 iPhone 的 设置 > 隐私与安全 > 照片 中允许本应用访问",
        android: "请在 系统设置 > 应用 > 权限 中允许照片/媒体访问",
        default: "请在系统设置中开启照片权限",
      }),
      [
        { text: "取消", style: "cancel" },
        { text: "去设置", onPress: () => Linking.openSettings() },
      ]
    );
  };
  return (
    <View className="flex-1 items-center justify-center bg-gray-100">
      <Button title="点击获取QQ表情包" onPress={turnEmoji} />
    </View>
  );
}
