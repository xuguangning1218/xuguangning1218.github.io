# XU Guangning · Academic Website

Thanks to [sbryngelson and the Academic Website Template contributors](https://github.com/sbryngelson/academic-website-template) for the original template.

## 在本地预览

这是由 GitHub Pages 托管的静态站点。使用 Python 3，在仓库根目录运行以下命令，再在浏览器访问 [本地主页](http://127.0.0.1:8000/)。

```powershell
python -m http.server 8000 --bind 127.0.0.1
```

各页面从 `assets/data/` 读取内容。修改 JSON 后保存并刷新浏览器即可。在终端按 `Ctrl+C` 停止服务。

## 文件位置

| 要更新的内容 | 数据文件 |
| --- | --- |
| 全站共用的姓名、职位、机构、联系方式、页脚及页面摘要 | `assets/data/site.json` |
| 首页简介、头像及首页列表标题 | `assets/data/home.json` |
| 研究方向、资助和专利 | `assets/data/research.json` |
| 论文、配图路径、会议、录用时间和引用 | `assets/data/publications.json` |
| 授课记录和教学评价 | `assets/data/teaching.json` |
| 新闻日期、正文和链接 | `assets/data/news.json` |
| 教育经历、工作经历、审稿和荣誉 | `assets/data/about.json` |

页面结构与路由在现有 HTML 中维护。所有页面共用 `assets/header.html`，新增或调整导航项时在这里编辑，链接的 `data-page` 与目标页的 `data-view` 对应，用于高亮当前页。共用样式在 `assets/site.css`，数据读取和分页在 `assets/site.js`，首页、Research 和 About 的内容渲染在 `assets/page-content.js`。

## 更新个人资料、资助和专利

- 在 `home.json` 的 `intro` 中编辑简介。要加粗的段落片段可设置 `"emphasis": true`。更换头像时把图片放进 `images/`，更新 `portrait.src` 和 `portrait.alt`，并填写图片尺寸。
- 在 `research.json` 的 `directions.entries`、`grants.entries` 或 `patents.entries` 增加条目。研究方向的 `topic` 与论文中的 `topic` 对应。已被新闻引用的资助项目应保留原有 `id`。专利中填写申请号、公开号和 `href`，页面会将公开记录链接放在条目末尾。
- 在 `about.json` 的 `education.entries` 和 `experience.entries` 更新经历。审稿和荣誉在 `service.groups` 分组管理。每个年份或时间段对应一条记录，该组的会议、期刊或荣誉分别写进 `items`。

## 新增或更新论文

在 `assets/data/publications.json` 的数组里添加一条记录。修改已有论文时沿用原有 `id`，因为它也是公开锚点。例如 `xu2026transkv` 对应 `/publications/#xu2026transkv`。锚点区分大小写。

```json
{
  "id": "dehkharghanian2027uiosbr",
  "title": "User Intention Oriented Session-Based Recommendation via Review–Explore Balancing",
  "authors": "Helena Dehkharghanian, Guangning Xu, Liping Jing, Michael Kwok-Po Ng",
  "correspondingAuthors": ["Guangning Xu"],
  "venue": "SSCI",
  "conference": {
    "year": "2027",
    "startDate": "2027-02-14",
    "endDate": "2027-02-17"
  },
  "acceptance": {
    "year": "2026",
    "announcementDate": "2026-11-10"
  },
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

- **期刊论文**使用 `"kind": "journal"`，`year` 填发表年份，`date` 可填更具体的发表时间，例如 `"2024-09"`。
- **会议论文**使用 `"kind": "conference"`。`venue` 填会议简称，`conference.year` 填举办年份，`startDate` 和 `endDate` 填官方日程。会议分轨可以填 `conference.track`，例如 `"Findings"`。`conference.source` 可保存官方日程链接。
- **录用时间**写在 `acceptance`。`year` 是 Publications 归类用的年份，确认收到通知的日期后可补 `date`，已知的通知时刻可按原记录填 `time`。`announcementDate` 是网站公布录用的日期，`source` 可记录链接或来源说明。页面只显示年份，具体日期用于同一年内排序，优先使用录用日期，其次用公告日或会议日期。
- **通讯作者**填在 `correspondingAuthors` 数组里。使用与 `authors` 中拼写一致的全名，Publications 会在对应姓名右上角加 `*`。
- **引用**保存在 `bib`，Cite 按该字段显示。BibTeX 年份以出版社推荐引用为准。完整摘要存于 `abstract`，页面简介用 `summary`。
- `topic` 选择 `efficient`、`graphs`、`spatiotemporal` 或 `nlp`，分别对应 Research 的高效基础模型、图学习、时空学习和早期自然语言处理研究。
- `paper`、`code`、`slides` 和 `talk` 可按实际情况填写。没有链接的字段可省略或留空。论文配图放在 `publications/figures/`，`image` 填 `/publications/figures/TransKV.png` 这类路径，大小写与文件名一致。`image` 留空时显示论文缩略图占位。
- 首页自动取排序靠前的三篇。Research 使用同一份数据按主题列出论文。

### 更换已发布论文的模型图

把新图放到 `publications/figures/`，例如 `publications/figures/TransKV-v2.png`。在 `assets/data/publications.json` 里找到 `id` 为 `xu2026transkv` 的条目，将 `image` 改为 `"/publications/figures/TransKV-v2.png"`。保存后刷新本地页面，首页和 Publications 会读取同一张图。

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

纯文字新闻填写 `date` 和 `text` 即可，`date` 记录消息发布日。链接论文时，把链接文字放在 `label`，将论文的 `id` 填到 `paper`，`text` 接在链接文字后。链接研究项目时，用 `"page": "research"`，将 `research.json` 中项目的 `id` 填到 `anchor`。外部公告可以用 `reference` 和 `referenceLabel` 补充。首页自动显示最新三条，News 页按日期倒序分页。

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

编辑时沿用各文件现有的 JSON 结构，新增项之间用逗号分隔。提交前在本地检查更新后的页面和链接，并用 `git diff` 确认改动。

```powershell
git add assets/data/publications.json
git commit -m "Update academic website"
git push origin master
```

把 `git add` 中的路径换成这次编辑的文件。站点文件在 `master` 分支的仓库根目录，发布来源可在 **Settings → Pages** 查看。推送后在仓库的 **Actions** 查看部署状态，再打开[正式网站](https://xuguangning1218.github.io/)确认更新。
