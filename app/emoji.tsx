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
import * as MediaLibrary from "expo-media-library";

// 模拟图片数据
const mockImages = [
  { id: "1", url: "https://picsum.photos/300/300?random=1", timestamp: new Date("2024-01-15") },
  { id: "2", url: "https://picsum.photos/300/300?random=2", timestamp: new Date("2024-01-20") },
  { id: "3", url: "https://picsum.photos/300/300?random=3", timestamp: new Date("2024-01-10") },
  { id: "4", url: "https://picsum.photos/300/300?random=4", timestamp: new Date("2024-01-25") },
  { id: "5", url: "https://picsum.photos/300/300?random=5", timestamp: new Date("2024-01-05") },
  { id: "6", url: "https://picsum.photos/300/300?random=6", timestamp: new Date("2024-01-30") },
  { id: "7", url: "https://picsum.photos/300/300?random=7", timestamp: new Date("2024-01-12") },
  { id: "8", url: "https://picsum.photos/300/300?random=8", timestamp: new Date("2024-01-18") },
  { id: "9", url: "https://picsum.photos/300/300?random=9", timestamp: new Date("2024-01-22") },
  // 确保 id 是字符串，以符合 FlatList 的 keyExtractor 要求
];

const { width } = Dimensions.get("window");
const numColumns = 3;
// 计算边距和图片尺寸
const totalSpacing = 10 * (numColumns - 1) + 20 * 2; // item 间距 + 容器左右 padding
const imageSize = (width - totalSpacing) / numColumns;

export default function EmojiPage() {
  const [sortOrder, setSortOrder] = useState<"recent" | "oldest">("recent");
  const [hasPermission, setHasPermission] = useState<boolean | null>(null);

  // 在每次屏幕获得焦点时，检查权限
  useFocusEffect(
    React.useCallback(() => {
      let isActive = true;

      const checkPermission = async () => {
        const permissions = await MediaLibrary.getPermissionsAsync();
        if (isActive) {
          if (permissions.granted) {
            setHasPermission(true);

          } else {
            setHasPermission(false);
            Alert.alert(
              "权限已丢失",
              "无法访问相册，将返回首页。",
              [{ text: "好的", onPress: () => router.replace("/") }]
            );
          }
        }
      };

      checkPermission();

      return () => {
        isActive = false;
      };
    }, [])
  );

  // 使用 useMemo 优化排序性能
  const sortedImages = useMemo(() => {
    return [...mockImages].sort((a, b) => {
      if (sortOrder === "recent") {
        return b.timestamp.getTime() - a.timestamp.getTime();
      } else {
        return a.timestamp.getTime() - b.timestamp.getTime();
      }
    });
  }, [sortOrder]); // 仅在 sortOrder 变化时重新计算

  const handleBack = (): void => {
    // 使用 back() 体验更好
    if (router.canGoBack()) {
      router.back();
    } else {
      router.replace("/"); // 如果不能返回，则替换到首页
    }
  };

  const toggleSortOrder = (): void => {
    setSortOrder(sortOrder === "recent" ? "oldest" : "recent");
  };

  // 渲染加载中的界面
  if (hasPermission === null) {
    return (
      <View className="flex-1 items-center justify-center bg-white">
        <ActivityIndicator size="large" color="#0000ff" />
        <Text className="mt-4 text-gray-600">正在验证相册权限...</Text>
      </View>
    );
  }

  // 渲染权限丢失的界面 (兜底)
  if (hasPermission === false) {
    return (
      <View className="flex-1 items-center justify-center bg-white p-5">
        <Text className="text-lg text-center text-red-500">权限验证失败或已丢失。</Text>
        <Text className="mt-2 text-center text-gray-500">请返回首页重新授权。</Text>
        <View className="mt-6">
          <Button title="返回首页" onPress={handleBack} />
        </View>
      </View>
    );
  }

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
        columnWrapperStyle={{ justifyContent: 'space-between' }}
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