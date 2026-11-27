# XU Guangning · Academic Website

Thanks to [sbryngelson and the Academic Website Template contributors](https://github.com/sbryngelson/academic-website-template) for the original template.

## 在本地预览

这是由 GitHub Pages 托管的静态站点。使用 Python 3，在仓库根目录运行以下命令，再在浏览器访问 [本地主页](http://127.0.0.1:8000/)。

```powershell
python -m http.server 8000 --bind 127.0.0.1
```

首页和列表从 JSON 读取内容，通过本地服务预览即可。在终端按 `Ctrl+C` 停止服务。

## 文件位置

| 要更新的内容 | 编辑位置 |
| --- | --- |
| 首页姓名、职位、机构、个人照片、简介和社交链接 | `index.html`，照片在 `images/` |
| 研究方向的文字、资助简介和专利 | `research/index.html` |
| 论文和引用信息 | `assets/data/publications.json`，论文列表页是 `publications/index.html` |
| 新闻 | `assets/data/news.json`，新闻列表页是 `allnews.html` |
| 授课记录和教学评价 | `assets/data/teaching.json`，教学页是 `teaching/index.html` |
| 个人经历和学术服务 | `about/index.html` |
| 全站样式、数据渲染和分页 | `assets/site.css`、`assets/site.js` |

## 更新个人资料、资助和专利

- 首页内容在 `index.html`。更换照片时把图片放进 `images/`，再更新照片的 `src` 路径及 `alt`。个人经历和学术服务在 `about/index.html` 的相应小节编辑。
- 在 `research/index.html` 按项目标题定位现有资助，填写简介。添加资助或专利时，可沿用同一小节中现有条目的 HTML 结构。专利条目可以填写专利号、简要说明和公开号页面链接。已经被新闻引用的项目应保留原有 `id`，以便旧链接继续有效。

## 新增或更新论文

在 `assets/data/publications.json` 的数组里添加一条记录。修改已有论文时沿用原有 `id`，因为它也是公开锚点。例如 `xu2026transkv` 对应 `/publications/#xu2026transkv`。锚点区分大小写。

```json
{
  "id": "dehkharghanian2027uiosbr",
  "title": "User Intention Oriented Session-Based Recommendation via Review–Explore Balancing",
  "authors": "Helena Dehkharghanian, Guangning Xu, Liping Jing, Michael Kwok-Po Ng",
  "year": "2026",
  "date": "2026-11-10",
  "venue": "SSCI 2027",
  "kind": "conference",
  "topic": "graphs",
  "short": "UIO-SBR",
  "status": "Accepted",
  "summary": "Models user intent from multiple views of session behavior and balances repeat and novel items at inference to predict the next item.",
  "code": "https://github.com/xuguangning1218/UIOSBR",
  "image": "",
  "bib": "@inproceedings{dehkharghanian2027uiosbr,\n  title = {User Intention Oriented Session-Based Recommendation via Review--Explore Balancing},\n  author = {Helena Dehkharghanian and Guangning Xu and Liping Jing and Michael Kwok-Po Ng},\n  booktitle = {2027 IEEE Symposium Series on Computational Intelligence (SSCI)},\n  year = {2027},\n  note = {Accepted}\n}"
}
```

- `year` 是页面上显示的年份。需要细排同一年的论文时，可另填 `date`，例如 `"2026-09"` 或 `"2026-09-17"`。录用论文可以先填写 `"status": "Accepted"`，论文上线后再更新状态和链接。BibTeX 中的年份与出版社推荐引用一致。
- `kind` 写 `journal` 或 `conference`。`topic` 选择 `efficient`、`graphs`、`spatiotemporal` 或 `nlp`，分别对应 Research 的高效基础模型、图学习、时空学习和早期自然语言处理研究。
- `paper`、`code`、`slides` 和 `talk` 可按实际情况填写。没有链接的字段可省略或留空。模型图放在 `models/`，`image` 填 `/models/TransKV.png` 这类路径，大小写与文件名一致。`image` 留空时显示论文缩略图占位。
- 首页自动取排序靠前的三篇。Research 使用同一份数据按主题列出论文。

### 更换已发布论文的模型图

把新图放到 `models/`，例如 `models/TransKV-v2.png`。在 `assets/data/publications.json` 里找到 `id` 为 `xu2026transkv` 的条目，将 `image` 改为 `"/models/TransKV-v2.png"`。保存后刷新本地页面，首页和 Publications 会读取同一张图。

## 新增新闻

在 `assets/data/news.json` 添加记录，`date` 使用 `YYYY-MM-DD`，`text` 写正文。

```json
{
  "date": "2026-11-10",
  "label": "UIO-SBR",
  "text": " was accepted as a full paper at SSCI 2027.",
  "page": "publications",
  "paper": "dehkharghanian2027uiosbr"
}
```

纯文字新闻填写 `date` 和 `text` 即可。链接论文时，把链接文字放在 `label`，将论文的 `id` 填到 `paper`，`text` 接在链接文字后。链接研究项目时，用 `"page": "research"` 和项目在 HTML 中的 `anchor`，锚点值省略开头的 `#`。外部公告可以用 `reference` 和 `referenceLabel` 补充。首页自动显示最新三条，News 页按日期倒序分页。

## 更新授课与教学评价

在 `assets/data/teaching.json` 中，每个学期的每门课占一条记录。页面按照文件中记录的顺序展示。新学期排在前面时，把新记录放到相应课程记录之前。

```json
{
  "term": "2026 S1",
  "course": "How to Survive in the World of Misinformation",
  "role": "Instructor",
  "institution": "Hong Kong Baptist University",
  "students": 88,
  "responses": null,
  "rating": null
}
```

`term`、`course`、`role`、`institution` 是字符串。需要时可填写 `level`，例如 `Undergraduate`。`students` 与 `responses` 使用整数，`rating` 使用五分制数值。数据还没出来时填 `null`。响应率由页面按评价人数除以选课人数计算，无需另填。

## 提交和部署

编辑 JSON 时保留数组结构，新增项之间用逗号分隔，最后一项后不加逗号。提交前在本地检查更新后的页面和链接，并用 `git diff` 确认改动。

```powershell
git add assets/data/publications.json
git commit -m "Update academic website"
git push origin master
```

把 `git add` 中的路径换成这次编辑的文件。站点文件在 `master` 分支的仓库根目录，发布来源可在 **Settings → Pages** 查看。推送后在仓库的 **Actions** 查看部署状态，再打开[正式网站](https://xuguangning1218.github.io/)确认更新。
