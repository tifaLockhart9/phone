const { withAndroidManifest } = require('@expo/config-plugins');

// 这是一个标准的Expo插件函数
module.exports = function withAndroidPermissions(config) {
  // withAndroidManifest 函数允许我们修改 AndroidManifest.xml
  return withAndroidManifest(config, async (config) => {
    // config.modResults.manifest 是我们可以操作的XML对象
    let androidManifest = config.modResults.manifest;

    // 确保 <uses-permission> 标签的数组存在，如果不存在就创建一个
    if (!androidManifest['uses-permission']) {
      androidManifest['uses-permission'] = [];
    }

    // 检查 MANAGE_EXTERNAL_STORAGE 权限是否已经存在，避免重复添加
    const hasPermission = androidManifest['uses-permission'].some(
      (p) => p.$['android:name'] === 'android.permission.MANAGE_EXTERNAL_STORAGE'
    );

    if (!hasPermission) {
      // 如果不存在，就把它添加进去
      console.log("插件：正在注入 MANAGE_EXTERNAL_STORAGE 权限...");
      androidManifest['uses-permission'].push({
        $: { // $ 符号代表XML标签的属性
          'android:name': 'android.permission.MANAGE_EXTERNAL_STORAGE',
        },
      });
    }

    // 返回修改后的配置
    return config;
  });
};