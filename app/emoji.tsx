import {
  View,
  Text,
  TouchableOpacity,
  ScrollView,
  Image,
  Dimensions,
  Alert,
  Platform,
  Linking,
} from "react-native";
import React, { JSX, useState, useEffect } from "react";
import { router } from "expo-router";
import * as MediaLibrary from "expo-media-library";

// 模拟图片数据
const mockImages = [
  {
    id: 1,
    url: "https://picsum.photos/300/300?random=1",
    timestamp: new Date("2024-01-15"),
  },
  {
    id: 2,
    url: "https://picsum.photos/300/300?random=2",
    timestamp: new Date("2024-01-20"),
  },
  {
    id: 3,
    url: "https://picsum.photos/300/300?random=3",
    timestamp: new Date("2024-01-10"),
  },
  {
    id: 4,
    url: "https://picsum.photos/300/300?random=4",
    timestamp: new Date("2024-01-25"),
  },
  {
    id: 5,
    url: "https://picsum.photos/300/300?random=5",
    timestamp: new Date("2024-01-05"),
  },
  {
    id: 6,
    url: "https://picsum.photos/300/300?random=6",
    timestamp: new Date("2024-01-30"),
  },
  {
    id: 7,
    url: "https://picsum.photos/300/300?random=7",
    timestamp: new Date("2024-01-12"),
  },
  {
    id: 8,
    url: "https://picsum.photos/300/300?random=8",
    timestamp: new Date("2024-01-18"),
  },
  {
    id: 9,
    url: "https://picsum.photos/300/300?random=9",
    timestamp: new Date("2024-01-22"),
  },
];

const { width } = Dimensions.get("window");
const imageSize = (width - 40) / 3; // 一排三张图片，左右各留20px边距

export default function Emoji(): JSX.Element {
  const [sortOrder, setSortOrder] = useState<"recent" | "oldest">("recent");
  const checkPermission = async (): Promise<boolean> => {
    const permissions = await MediaLibrary.getPermissionsAsync();
    return permissions.status === "granted";
  };
  useEffect(() => {
    checkPermission().then((granted) => {
      if (!granted) {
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
      }
    });
  }, []);
  const handleBackToHome = (): void => {
    router.push("/");
  };

  const toggleSortOrder = (): void => {
    setSortOrder(sortOrder === "recent" ? "oldest" : "recent");
  };

  const sortedImages = [...mockImages].sort((a, b) => {
    if (sortOrder === "recent") {
      return b.timestamp.getTime() - a.timestamp.getTime();
    } else {
      return a.timestamp.getTime() - b.timestamp.getTime();
    }
  });

  return (
    <View className="flex-1 bg-gray-50">
      {/* 顶部导航栏 */}
      <View className="flex-row items-center justify-between px-5 py-4 bg-white border-b border-gray-200">
        <TouchableOpacity
          onPress={handleBackToHome}
          className="flex-row items-center"
        >
          <Text className="text-blue-600 text-lg">← 返回首页</Text>
        </TouchableOpacity>

        <TouchableOpacity
          onPress={toggleSortOrder}
          className="bg-blue-100 px-4 py-2 rounded-lg"
        >
          <Text className="text-blue-600 font-medium">
            {sortOrder === "recent" ? "最近时间" : "最早时间"}
          </Text>
        </TouchableOpacity>
      </View>

      {/* 图片列表 */}
      <ScrollView className="flex-1 px-5 py-4">
        <View className="flex-row flex-wrap justify-between">
          {sortedImages.map((image, index) => (
            <View
              key={image.id}
              className="mb-8"
              style={{ width: imageSize, height: imageSize }}
            >
              <Image
                source={{ uri: image.url }}
                className="w-full h-full rounded-lg"
                resizeMode="cover"
              />
              <Text className="text-xs text-gray-500 mt-2 text-center">
                {image.timestamp.toLocaleDateString()}
              </Text>
            </View>
          ))}
        </View>
      </ScrollView>
    </View>
  );
}
