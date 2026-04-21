一个基于 React + Vite 的纯前端网页，Coded By GPT-5.4 With Codex.
地址：https://akivili.wiki

## 收录内容

1. 差分宇宙：乐园漫记事件文本（截至4.1，更新中）
2. ...

## 数据格式

```json
[
  {
    "key": "OccurrenceName",
    "name": "中文名",
    "index": 0,
    "content": {
      "nodes": [
        {
          "id": 0,
          "text": [
            {
              "role": "模拟宇宙/你",
              "message": "文本内容"
            }
          ]
        },
        {
          "id": 1,
          "text": [
            {
              "role": "模拟宇宙/你",
              "message": "文本内容"
            }
          ]
        }
      ],
      "edges": [
        {
          "id": 0,
          "from": 0,
          "to": 1
        },
        {
          "type": "loop",
          "id": 1,
          "from": 1,
          "to": 1
        }
      ]
    }
  }
]
```

## 数据维护位置

如果需要新增或修改事件，请改以下位置：

1. 修改 `public/data/occurrenceList.json`
   - 控制侧边栏列表顺序、名称、图片路径、详情文件路径
2. 修改 `public/data/occurrences/*.json`
   - 控制单个事件的节点、对话内容、连线关系
3. 如需更换图片，修改 `public/picture/*`
   - 并同步更新 `public/data/occurrenceList.json` 里的 `image`
