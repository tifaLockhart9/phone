import {
  View,
  Text,
  TouchableOpacity,
  Image,
  Dimensions,
  Alert,
  Button,
  ActivityIndicator,
  FlatList, // 1. 引入 FlatList
} from "react-native";
import React, { useState, useMemo } from "react";
import { router, useFocusEffect } from "expo-router";
import { check, PERMISSIONS, RESULTS } from "react-native-permissions";
import { Platform, Linking } from "react-native";

// 模拟图片数据
const mockImages = [
  {
    id: "1",
    url: "https://picsum.photos/300/300?random=1",
    timestamp: new Date("2024-01-15"),
  },
  {
    id: "2",
    url: "https://picsum.photos/300/300?random=2",
    timestamp: new Date("2024-01-20"),
  },
  {
    id: "3",
    url: "https://picsum.photos/300/300?random=3",
    timestamp: new Date("2024-01-10"),
  },
  {
    id: "4",
    url: "https://picsum.photos/300/300?random=4",
    timestamp: new Date("2024-01-25"),
  },
  {
    id: "5",
    url: "https://picsum.photos/300/300?random=5",
    timestamp: new Date("2024-01-05"),
  },
  {
    id: "6",
    url: "https://picsum.photos/300/300?random=6",
    timestamp: new Date("2024-01-30"),
  },
  {
    id: "7",
    url: "https://picsum.photos/300/300?random=7",
    timestamp: new Date("2024-01-12"),
  },
  {
    id: "8",
    url: "https://picsum.photos/300/300?random=8",
    timestamp: new Date("2024-01-18"),
  },
  {
    id: "9",
    url: "https://picsum.photos/300/300?random=9",
    timestamp: new Date("2024-01-22"),
  },
];

const { width } = Dimensions.get("window");
const numColumns = 3;
const totalSpacing = 10 * (numColumns - 1) + 20 * 2;
const imageSize = (width - totalSpacing) / numColumns;

export default function EmojiPage() {
  const [sortOrder, setSortOrder] = useState<"recent" | "oldest">("recent");

  const sortedImages = useMemo(() => {
    return [...mockImages].sort((a, b) => {
      if (sortOrder === "recent") {
        return b.timestamp.getTime() - a.timestamp.getTime();
      } else {
        return a.timestamp.getTime() - b.timestamp.getTime();
      }
    });
  }, [sortOrder]);

  const handleBack = (): void => {
    if (router.canGoBack()) {
      router.back();
    } else {
      router.replace("/");
    }
  };

  const toggleSortOrder = (): void => {
    setSortOrder(sortOrder === "recent" ? "oldest" : "recent");
  };
  const checkAndGet = async () => {
    // 仅在Android上执行此逻辑
    if (Platform.OS !== "android") {
      Alert.alert("提示", "此功能仅适用于Android平台。");
      return;
    }
    const permission = "android.permission.MANAGE_EXTERNAL_STORAGE" as const;
    const result = await check(permission as any);
    console.log(result), console.log(RESULTS.GRANTED);
    if (result === RESULTS.GRANTED) {
      Alert.alert("权限状态", "所有文件访问权限已具备！");
    } else {
      Alert.alert(
        "需要权限",
        "需要“所有文件访问权限”才能继续，请在接下来的设置页面中开启此应用的权限。",
        [
          { text: "取消", style: "cancel" },
          { text: "去设置", onPress: () => Linking.openSettings() },
        ]
      );
    }
  };
  //检查获取权限
  useFocusEffect(() => {
    checkAndGet();
  });

  // 权限正常，渲染主界面
  return (
    <View className="flex-1 bg-gray-50">
      {/* 顶部导航栏 */}
      <View className="flex-row items-center justify-between px-5 pt-4 pb-3 bg-white border-b border-gray-200">
        <TouchableOpacity onPress={handleBack} className="p-2 -ml-2">
          <Text className="text-blue-600 text-lg">← 返回</Text>
        </TouchableOpacity>

        <TouchableOpacity
          onPress={toggleSortOrder}
          className="bg-blue-100 px-4 py-2 rounded-full"
        >
          <Text className="text-blue-600 font-medium">
            排序: {sortOrder === "recent" ? "由近到远" : "由远到近"}
          </Text>
        </TouchableOpacity>
      </View>

      {/* 图片列表 (使用 FlatList) */}
      <FlatList
        data={sortedImages}
        keyExtractor={(item) => item.id}
        numColumns={numColumns}
        contentContainerStyle={{ paddingHorizontal: 20, paddingTop: 20 }}
        columnWrapperStyle={{ justifyContent: "space-between" }}
        renderItem={({ item }) => (
          <View
            className="mb-1" // 使用 mb-5 控制行间距
            style={{ width: imageSize }}
          >
            <Image
              source={{ uri: item.url }}
              className="w-full h-full rounded-lg bg-gray-200"
              style={{ height: imageSize }} // 确保是正方形
              resizeMode="cover"
            />
            <Text className="text-xs text-gray-500 mt-1 text-center">
              {item.timestamp.toLocaleDateString()}
            </Text>
          </View>
        )}
      />
    </View>
  );
}
