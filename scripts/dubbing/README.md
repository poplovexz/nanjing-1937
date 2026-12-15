# 重新制作中文配音

发布包直接播放合成好的音轨。网页使用 14 个 MiniMax 预设音色。角色台词是情境创作，旁白转述史料。重配没有使用幸存者录音或真人声音克隆。

## 台词与音色

- [步行主线](../../src/walk/story.json)、[支巷](../../src/walk/side.json)、[六处独立场景](../../src/tour/voicebook.json) 共 100 处发声。相同角色、台词和语气共用一条录音。
- [视频解说](../documentary/narration.json)按镜头整段生成，每个数组内的句子按字幕分行。片尾静默。
- [cast.json](cast.json) 指定角色的音色、语速、语气和目标响度。[direction.json](direction.json) 按台词全文覆盖特定语速。改词时一并修改或删除对应条目。
- [mix.json](mix.json) 管理响度上限、左右声道、早期反射、首尾留白和重叠检查。旁白居中，人物对白略有左右区分，视角转动时声像保持不变。

## 生成与混音

需要 Python 3、NumPy、Node.js 22、FFmpeg 和 FFprobe。准备一个仓库外的空目录，用环境变量 `CACHE_PATH` 指向它。在项目根目录执行以下命令生成请求清单。若只需网页，省略 `--film`。

```bash
python3 scripts/dubbing/cues.py "$CACHE_PATH/lines.json" --film
cp scripts/dubbing/record.py "$CACHE_PATH/"
```

下面这一步会把待录台词发给 MiniMax 并消耗语音服务额度。请在已登录且提供语音合成连接器的 mcode 会话中，以缓存目录为工作目录，检查当前连接器参数后执行。生成的原始文件、回执和临时下载文件均保存在缓存目录，勿提交。相同请求再次运行时跳过已有录音，并复用已生成的资源回执。不同批次的合成结果可能有差异。

```bash
python3 record.py lines.json
```

回到项目根目录，以下操作只使用本地文件。混音将替换项目里的语音和字幕时长。遇到超出时段的长句，请在台词表精简或调整语速，重新生成相应台词。

```bash
python3 scripts/dubbing/mix.py "$CACHE_PATH"
python3 tests/dubbing.py
node scripts/dubbing/preview.mjs
npm run walk
npm run explore
```

如果还录了视频旁白，运行 `python3 scripts/dubbing/documentary.py "$CACHE_PATH"` 替换旁白母带和字幕时间。字幕分行会在预计位置附近寻找语音停顿。编码前请复查各段落，完整视频流程见[剪辑说明](../../study/城内与江岸.md)。

## 女性的证言

[专题的五节旁白](../../src/witness/chapters.json)单独录制，使用同一旁白音色。为这 25 句单设缓存目录，避免覆盖主线清单。

```bash
python3 scripts/dubbing/witness.py "$CACHE_PATH/witness" --prepare
cp scripts/dubbing/record.py "$CACHE_PATH/witness/"
```

在已登录的 mcode 会话中进入这个子目录，运行上文的 `python3 record.py lines.json`，会使用语音服务额度。录音齐全后回到仓库根目录执行下列命令，重新生成专题 MP3、章节时间与逐句字幕时点。浏览器测试需要安装 Chromium。

```bash
python3 scripts/dubbing/witness.py "$CACHE_PATH/witness"
npm run walk
npm run test:witness
```
