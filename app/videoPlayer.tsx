import React, { useState, useCallback, useEffect } from "react";
import { View, Text, TouchableOpacity, Alert, StyleSheet, Dimensions } from "react-native";
import { router, useFocusEffect } from "expo-router";
import * as Clipboard from "expo-clipboard";
import { useEvent } from "expo";
import { useVideoPlayer, VideoView } from "expo-video";
import * as ScreenOrientation from "expo-screen-orientation";

// 获取屏幕尺寸喵~
const { width: screenWidth } = Dimensions.get('window');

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

// 创建样式对象，确保VideoView能正确显示喵~
const styles = StyleSheet.create({
  videoContainer: {
    width: '100%',
    height: 288, // 相当于 h-72 (72 * 4 = 288px)
    backgroundColor: '#000000',
    borderRadius: 8,
    overflow: 'hidden',
    // 添加边框确保容器可见喵~
    borderWidth: 1,
    borderColor: '#e5e7eb',
  },
  videoView: {
    width: '100%',
    height: '100%',
    backgroundColor: '#000000',
  },
});

export default function VideoPlayerPage() {
  const [clipboardText, setClipboardText] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  // 使用HTTPS视频源，确保生产环境可以播放喵~
  const [videoSource, setVideoSource] = useState<string>(
    "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4"
  );
  const [contentFit, setContentFit] = useState<"contain" | "cover" | "fill">(
    "cover"
  );
  const [isFullscreen, setIsFullscreen] = useState<boolean>(false);

  const player = useVideoPlayer(videoSource, (player) => {
    player.loop = true;
    console.log("视频播放器初始化完成喵~", videoSource);
  });

  const { isPlaying } = useEvent(player, "playingChange", {
    isPlaying: player.playing,
  });

  // 添加视频状态监听，帮助调试喵~
  useEvent(player, "statusChange", {
    status: player.status,
  });


  const handleBack = () => {
    if (router.canGoBack()) {
      router.back();
    } else {
      router.replace("/");
    }
  };

  const togglePlayPause = useCallback(() => {
    if (isPlaying) {
      player.pause();
    } else {
      player.play();
    }
  }, [isPlaying, player]);

  // 切换视频适配模式
  const toggleContentFit = useCallback(() => {
    const modes: ("contain" | "cover" | "fill")[] = [
      "contain",
      "cover",
      "fill",
    ];
    const currentIndex = modes.indexOf(contentFit);
    const nextIndex = (currentIndex + 1) % modes.length;
    setContentFit(modes[nextIndex]);
  }, [contentFit]);

  // 处理全屏进入事件
  const handleFullscreenEnter = useCallback(async () => {
    console.log("进入全屏模式喵~");
    setIsFullscreen(true);
    try {
      // 切换到横屏模式
      await ScreenOrientation.lockAsync(
        ScreenOrientation.OrientationLock.LANDSCAPE
      );
    } catch (error) {
      console.error("切换横屏失败:", error);
    }
  }, []);

  // 处理全屏退出事件
  const handleFullscreenExit = useCallback(async () => {
    console.log("退出全屏模式喵~");
    setIsFullscreen(false);
    try {
      // 切换回竖屏模式
      await ScreenOrientation.lockAsync(
        ScreenOrientation.OrientationLock.PORTRAIT_UP
      );
    } catch (error) {
      console.error("切换竖屏失败:", error);
    }
  }, []);

  const checkClipboard = useCallback(async () => {
    try {
      setIsLoading(true);
      const textFromClipboard = await Clipboard.getStringAsync();

      if (textFromClipboard && textFromClipboard.trim()) {
        setClipboardText(textFromClipboard.trim());

        if (
          (textFromClipboard.startsWith("http://") ||
            textFromClipboard.startsWith("https://")) &&
          isPotentialVideoUrl(textFromClipboard)
        ) {
          // 检查是否是HTTP链接
          const isHttpLink = textFromClipboard.startsWith("http://");
          const linkType = isHttpLink ? "HTTP (无证书)" : "HTTPS (安全)";

          Alert.alert(
            "发现视频链接喵~",
            `检测到剪贴板中有新的视频链接\n类型: ${linkType}\n要播放这个视频吗？`,
            [
              { text: "取消", style: "cancel" },
              {
                text: "播放",
                onPress: () => {
                  setVideoSource(textFromClipboard.trim());
                  if (isHttpLink) {
                    console.log("正在加载HTTP视频链接（无证书）");
                  }
                },
              },
            ]
          );
        }
      }
    } catch (error) {
      Alert.alert("错误", "获取剪贴板内容失败喵~");
    } finally {
      setIsLoading(false);
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      checkClipboard();
    }, [checkClipboard])
  );

  // 组件卸载时恢复竖屏模式
  useEffect(() => {
    return () => {
      // 组件卸载时，确保恢复竖屏模式
      ScreenOrientation.lockAsync(
        ScreenOrientation.OrientationLock.PORTRAIT_UP
      ).catch((error) => console.error("恢复竖屏失败:", error));
    };
  }, []);

  return (
    <View className="flex-1 bg-gray-100">
      <View className="flex-row items-center justify-between px-4 pt-12 pb-3 bg-white border-b border-gray-200">
        <TouchableOpacity onPress={handleBack} className="p-2">
          <Text className="text-blue-500 text-lg font-semibold">← 返回</Text>
        </TouchableOpacity>
        <Text className="text-lg font-bold text-gray-800">视频播放器</Text>
        <View className="w-16" />
      </View>

      <View className="flex-1 p-5">
        <View className="bg-white rounded-lg p-4 mb-4 shadow-sm">
          <Text className="text-lg font-semibold mb-3 text-gray-800">
            剪贴板内容:
          </Text>
          <Text className="text-sm text-gray-600 bg-gray-50 p-3 rounded border">
            {isLoading ? "正在读取剪贴板..." : clipboardText || "剪贴板为空"}
          </Text>
          {clipboardText && clipboardText.startsWith("http") && (
            <View className="mt-2 p-2 bg-blue-50 rounded border-l-4 border-blue-400">
              <Text className="text-xs text-blue-700">
                🔗 链接类型:{" "}
                {clipboardText.startsWith("https://")
                  ? "🔒 HTTPS (安全)"
                  : "⚠️ HTTP (已配置支持)"}
              </Text>
              <Text className="text-xs text-blue-600 mt-1">
                {isPotentialVideoUrl(clipboardText)
                  ? "✅ 可能是视频链接"
                  : "❌ 可能不是视频"}
              </Text>
              {!clipboardText.startsWith("https://") && (
                <Text className="text-xs text-orange-600 mt-1">
                  💡 HTTP链接已配置支持，可以正常播放喵~
                </Text>
              )}
            </View>
          )}
        </View>

        <View className="flex-row gap-3 mb-4">
          <TouchableOpacity
            onPress={checkClipboard}
            className="flex-1 bg-blue-500 py-3 px-4 rounded-lg items-center"
            disabled={isLoading}
          >
            <Text className="text-white text-sm font-semibold">
              {isLoading ? "检查中..." : "检查剪贴板"}
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            onPress={togglePlayPause}
            className="flex-1 bg-green-500 py-3 px-4 rounded-lg items-center"
          >
            <Text className="text-white text-sm font-semibold">
              {isPlaying ? "暂停" : "播放"}
            </Text>
          </TouchableOpacity>
        </View>

        <View className="mb-4">
          <TouchableOpacity
            onPress={toggleContentFit}
            className="bg-orange-500 py-3 px-4 rounded-lg items-center"
          >
            <Text className="text-white text-sm font-semibold">
              适配:{" "}
              {contentFit === "contain"
                ? "完整显示"
                : contentFit === "cover"
                ? "填充裁剪"
                : "拉伸填充"}
            </Text>
          </TouchableOpacity>
        </View>

        <View className="bg-white rounded-lg p-4 shadow-sm">
          <Text className="text-lg font-semibold mb-2 text-gray-800">
            视频播放器
          </Text>
          <Text className="text-xs text-gray-600 mb-2 break-all">
            当前源: {videoSource}
          </Text>
          <Text className="text-xs text-gray-600 mb-3">
            适配模式:{" "}
            {contentFit === "contain"
              ? "完整显示 (contain)"
              : contentFit === "cover"
              ? "填充裁剪 (cover)"
              : "拉伸填充 (fill)"}
            {isFullscreen && " | 🌐 全屏横屏模式"}
          </Text>

          {/* 使用View容器包装VideoView，确保样式正确应用喵~ */}
          <View style={styles.videoContainer}>
            <VideoView
              style={styles.videoView}
              player={player}
              allowsFullscreen
              allowsPictureInPicture
              contentFit={contentFit}
              onFullscreenEnter={handleFullscreenEnter}
              onFullscreenExit={handleFullscreenExit}
              // 添加一些额外的属性确保视频能正确显示喵~
              nativeControls={true}
              showsTimecodes={true}
            />
          </View>
        </View>
      </View>
    </View>
  );
}
