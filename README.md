# 星日和 ｜ 12星座占い

12星座のイラストか誕生日から星座を選ぶと、指定日の運勢とラッキーアイテムを表示します。日付と星座に応じて同じ結果を表示する、エンターテインメント用のアプリです。

## GitHub Pagesで公開する

1. ZIPを展開し、中の `index.html` がリポジトリの直下になるように、ファイルとフォルダをまとめて `main` ブランチに追加し、コミットします。
2. リポジトリの **Settings → Pages** を開き、**Build and deployment** の **Source** で **Deploy from a branch** を選択します。
3. **Branch** に `main`、フォルダに `/ (root)` を指定し、**Save** をクリックします。別のブランチに追加した場合はそのブランチを選んでください。
4. 公開処理が完了したら、Pagesの設定画面に表示されるURLを開きます。

[GitHub公式の設定手順](https://docs.github.com/ja/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site)

## ローカルで確認する

展開したフォルダの構成を保ったまま、ブラウザで `index.html` を開きます。ビルド、サーバー、外部ライブラリ、APIキーはいずれも不要です。

## ファイルの役割

| パス | 内容 |
| --- | --- |
| `index.html` | 画面の構成、ナビゲーション、誕生日と日付の入力欄 |
| `css/style.css` | 配色、レイアウト、スマートフォン向けの調整 |
| `image/` | 星座や背景などのSVG画像 |
| `js/data.js` | 星座の境界日、占いの文章、色、アイテム |
| `js/app.js` | 誕生日判定、日付ごとの順位と運勢の計算、画面の切り替え |
| `.nojekyll` | 静的ファイルをそのまま配信するための空ファイル |

マイ星座を設定すると、選んだ星座の番号をブラウザのローカルストレージに保存します。誕生日は保存せず、外部にも送信しません。
