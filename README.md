# Test — Portfolio 2026（暗色动效版）

**已上线：https://texseue.github.io/**

当前页面内容已全部替换为占位文字 `Test`（个人信息已清空）。

单页网站：首页往下滚就是全部内容（Hero → 跑马灯 → About → Selected Work → Contact → Footer）。
上一版浅色编辑风保存在 git 分支 `v1-light`，需要时可以拿回来。

## 文件都是什么

| 文件 | 是什么 |
|---|---|
| `index.html` | 全部内容（单页） |
| `css/style.css` | 全部样式；顶部 `:root` 里改颜色 |
| `js/main.js` | 全部动效（加载动画、光标、粒子、横向滚动、逐词点亮） |
| `vendor/` | 第三方库：GSAP、ScrollTrigger、SplitText、Lenis（本地文件，不联网也能跑） |
| `fonts/` | 4 个字体文件（Inter Tight / Instrument Serif / JetBrains Mono，都是免费开源字体） |
| `images/` | 放作品图、头像 |
| `打开网站.command` | 双击在浏览器打开本地版本 |

## 先看现在的样子

双击 `打开网站.command`；（重新）加载时会先播一个 0→100 的开场动画，然后字号和视频按顺序入场。

## 要改的占位内容（搜关键词就能找到）

| 现在是 | 改成 |
|---|---|
| 页面里所有 `Test`（标题、自我介绍、基本信息、三个作品、页脚） | 你的真实内容 |
| `test@example.com`、GitHub / Instagram / Bilibili 链接（现指向首页） | 你的真实联系方式 |
| 三张渐变色卡片 | 换成真实图片，见下一节 |

About 大字段落、基本信息表也在 `index.html` 里，直接改文字即可。

## 换作品图（重要）

在 `index.html` 里找 `作品 01` 这一段：

```html
<!-- <img src="images/work1.jpg" alt="WALL 的画面"> -->
<div class="visual-img visual-img--a" aria-hidden="true"></div>
<span class="visual-caption">WALL — 1600 × 1000</span>
```

1. 把图放进 `images/`，文件名用英文（`work1.jpg`、`work2.jpg`、`work3.jpg`）。
2. 去掉 `<!--` 和 `-->`。
3. 删掉 `<div class="visual-img ...">...</div>` 那一整行。
4. 把 `visual-caption` 里的文字改成图名/尺寸。

作品图建议 1600×1000（16:10），页面会自动裁切并加一点横向视差。

## 改颜色

`css/style.css` 最上面：

```css
--bg:      #14171A;   /* 页面底色（蓝调炭黑） */
--ink:     #F2F3EE;   /* 主文字 */
--accent:  #C8FF3D;   /* 酸性青柠 */
--accent-2:#E4FF73;   /* hover 时的浅青柠 */
--grad:    linear-gradient(100deg, #C8FF3D 0%, #E4FF73 55%, #A6FF6E 100%); /* 进度条 / 大字渐变的渐变条 */
```

改完保存，刷新浏览器即可。

## 更新线上版本

```bash
cd ~/Desktop/my_website
git add -A && git commit -m "update website" && git push
```

约 1 分钟后刷新生效。

## 技术栈（备查）

- **GSAP 3.15.1** + ScrollTrigger + SplitText（GreenSock 被 Webflow 收购后全部插件已免费）
- **Lenis 1.3.1** 平滑滚动
- 粒子背景是手写的 canvas（`js/main.js` 第 4 段），跟随鼠标靠近会变亮，手机自动减量
- **两个坑，升级库时注意**：
  1. Lenis 官方 `lenis.min.js` 的压缩代码用了全局变量 `e`，和 SplitText 撞名（会导致 `this.animate.stop is not a function`）。这里的文件已经包了一层 `(function(){ ... })();` 隔离作用域，以后重新下载 Lenis 要保留这层包装。
  2. CSS 里给 GSAP 动画的元素写 `transform: translateY(105%)` 会被 GSAP 当 px 读，动画到不了位（联系页大字 `talk.` 的 `.b` 层就踩过这个坑）。初始位移改用 `top:100%`，GSAP 只用 `yPercent` 动。

## 系统设置兼容

- 手机 / 触屏：隐藏自定义光标，横向作品滚动自动改为竖排卡片
- 开「减少动态效果」：关掉加载动画和装饰动效，内容照常显示
- 无网络：字体和库都在本地，双击也能跑
