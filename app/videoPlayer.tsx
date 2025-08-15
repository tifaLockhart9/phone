import React, { useState, useCallback } from "react";
import { View, Text, TouchableOpacity } from "react-native";
import { router, useFocusEffect } from "expo-router";
import * as Clipboard from "expo-clipboard";
import { useEvent } from "expo";
import { useVideoPlayer, VideoView } from "expo-video";

// 这个辅助函数保持不变，用于过滤掉明显的图片链接
const isPotentialVideoUrl = (url: string): boolean => {
  const lowercasedUrl = url.toLowerCase();
  const imageExtensions = [
    ".jpg",
    ".jpeg",
    ".png",
    ".gif",
    ".webp",
    ".avif",
    ".bmp",
  ];
  if (imageExtensions.some((ext) => lowercasedUrl.endsWith(ext))) {
    return false;
  }
  return true;
};

export default function VideoPlayerPage() {
  const [clipboardText, setClipboardText] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [videoSource, setVideoSource] = useState<string>(
    "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4"
  );
  const player = useVideoPlayer(videoSource, (player) => {
    player.loop = true;
    player.play();
  });
  const { isPlaying } = useEvent(player, "playingChange", {
    isPlaying: player.playing,
  });
  const handleBack = (): void => {
    if (router.canGoBack()) {
      router.back();
    } else {
      router.replace("/");
    }
  };

  // 检查剪贴板内容
  const checkClipboard = useCallback(async () => {
    try {
      setIsLoading(true);
      const textFromClipboard = await Clipboard.getStringAsync();
      console.log("剪贴板内容:", textFromClipboard);

      if (textFromClipboard) {
        setClipboardText(textFromClipboard);

        // 检查是否是视频链接
        if (
          (textFromClipboard.startsWith("http://") ||
            textFromClipboard.startsWith("https://")) &&
          isPotentialVideoUrl(textFromClipboard)
        ) {
          console.log("发现视频链接:", textFromClipboard);
          setVideoSource(textFromClipboard);
        }
      }
    } catch (error) {
      console.error("获取剪贴板内容失败:", error);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      checkClipboard();
    }, [checkClipboard])
  );

  return (
    <View className="flex-1 bg-gray-100">
      {/* 顶部导航栏 */}
      <View className="flex-row items-center justify-between px-4 pt-12 pb-3 bg-white border-b border-gray-200 shadow-sm">
        <TouchableOpacity onPress={handleBack} className="p-2">
          <Text className="text-blue-500 text-lg font-semibold">← 返回</Text>
        </TouchableOpacity>
        <Text className="text-lg font-bold">视频播放器</Text>
        <View className="w-16" />
      </View>

      {/* 剪贴板内容显示区域 */}
      <View className="flex-1 p-5">
        <View className="bg-white rounded-lg p-4 shadow-sm">
          <Text className="text-lg font-semibold mb-3 text-gray-800">
            剪贴板内容:
          </Text>

          {isLoading ? (
            <View className="py-8">
              <Text className="text-gray-500 text-center">
                正在读取剪贴板...
              </Text>
            </View>
          ) : clipboardText ? (
            <View className="bg-gray-50 p-3 rounded border">
              <Text className="text-gray-700 break-all">{clipboardText}</Text>

              {/* 显示链接类型判断 */}
              {clipboardText.startsWith("http") && (
                <View className="mt-3 pt-3 border-t border-gray-200">
                  <Text className="text-sm text-gray-600">
                    链接类型:{" "}
                    {isPotentialVideoUrl(clipboardText)
                      ? "可能是视频链接"
                      : "图片链接"}
                  </Text>
                </View>
              )}
            </View>
          ) : (
            <View className="py-8">
              <Text className="text-gray-500 text-center">
                剪贴板为空或无法读取
              </Text>
            </View>
          )}
        </View>

        {/* 手动刷新按钮 */}
        <TouchableOpacity
          onPress={checkClipboard}
          className="bg-blue-500 p-3 rounded-lg mt-4"
        >
          <Text className="text-white text-center font-medium">
            手动检查剪贴板
          </Text>
        </TouchableOpacity>
      </View>
      <VideoView className="w-full h-[200px] bg-red-500" player={player} allowsFullscreen />
    </View>
  );
}
