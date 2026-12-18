# 我的网站 · 使用说明

四个页面、一个样式表，纯 HTML + CSS，不用装任何软件。

## 已上线（GitHub Pages）

- **网址：https://texseue.github.io/**
- 仓库：https://github.com/TexSeue/TexSeue.github.io（public）

改完文件后怎么更新线上版本：在 `my_website` 文件夹里打开「终端」（或直接跟我说），执行

```bash
git add -A && git commit -m "update website" && git push
```

约 1 分钟后刷新生效。也可以直接在 github.com 仓库页面里点 Add file → Upload files 传新文件。

## 文件夹里都是什么

| 文件 | 是什么 |
|---|---|
| `index.html` | 首页（打开网站看到的第一页） |
| `works.html` | 作品页 |
| `about.html` | 关于我 |
| `contact.html` | 联系我 |
| `css/style.css` | 全部样式（颜色、字号、排版都在这） |
| `images/` | 放图片（作品图、头像） |
| `打开网站.command` | 双击就能在浏览器里打开网站 |

## 怎么做（按顺序）

**1. 先看现在的样子**

- 方法一：在这个文件夹里双击 `打开网站.command`，浏览器会自动打开首页。
- 方法二：按住 `index.html` 点右键 → 打开方式 → 选 Chrome / Safari。

**2. 改文字**

1. 按 `Command + 空格`，输入「文本编辑」回车。
2. 在文本编辑里按 `Command + O`，选这个文件夹里的 `index.html`。
3. 把 `【】` 里的字换成你自己的，保存（`Command + S`）。
4. 回到浏览器刷新（`Command + R`）。

> 如果「文本编辑」把页面存成了 .rtf 而不是 .html：在文本编辑菜单里「格式 → 制作纯文本」，再保存。
> 实在打不开，直接跟我说，我帮你改。

**3. 放图片**

1. 把图片拖进 `images` 文件夹，改成简单英文名（如 `work1.jpg`，不要用中文名和空格）。
2. 打开 `works.html`（或 `about.html`），找到这几行：
   ```html
   <!-- <img src="images/work1.jpg" alt="作品一的画面"> -->
   IMAGE PLACEHOLDER — 1600 × 1000
   ```
3. 删掉 `<!--` 和 `-->`，再删掉下一行的 `IMAGE PLACEHOLDER — 1600 × 1000`，保存。图片就出来了。
4. 作品图建议 1600×1000 横图（16:10），头像 800×1000 竖图（4:5），自动裁切不会变形。

**4. 改颜色 / 字号**

打开 `css/style.css`，最上面有：
```css
--paper:  #FAF8F3;   /* 页面底色 */
--ink:    #17150F;   /* 文字颜色 */
--accent: #8A5A12;   /* 强调色 */
```
把 `#` 后面的六位颜色码换掉就行（可以上网搜「颜色选择器」挑一个复制过来）。

**5. 交作业**

对这个文件夹点右键 → 压缩「my_website」→ 得到 `my_website.zip`，上传即可。
（压缩包是系统自动生成的，如果在文件夹外面多出 `__MACOSX` 文件夹，忽略它。）

## 可以免费上线（如果老师要链接）

- **Netlify Drop**：打开 `app.netlify.com/drop`，把整个 `my_website` 文件夹拖进页面，几秒就会给一个网址，免费。以后改完再拖一次就更新了。
- **GitHub Pages**：需要注册 GitHub，稍麻烦一点，需要时我带你做。

## 还没做的东西

- 留言表单（要发邮件出去必须有后台服务，纯 HTML 做不到；需要的话可以接 Formspree）。
- 滚动出现动画、深色模式（用 CSS 就能加，但先别急，等确定评分标准再说）。
- 单独的「作品详情页」——现在三个作品挤在一页，如果作业要求详情页可以拆。

## 改之前先备份

复制整个 `my_website` 文件夹，改名为 `my_website_backup`。改坏了就把它拷回来。
