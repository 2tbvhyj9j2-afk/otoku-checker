お得チェッカー PWA版

【できること】
・最大3商品を同時比較
・重量(g)、容量(mL)、個数で比較
・購入パック数、無料でもらえる数、割引率、クーポン、送料、ポイント還元率を入力
・単価の安い順にランキング表示
・比較履歴を端末内に保存
・一度読み込んだ後は基本的な画面をオフライン利用

【GitHub Pagesで公開する手順】
1. ZIPを解凍します。
2. GitHubで新しいPublicリポジトリを作成します（例: otoku-checker）。
3. 解凍したフォルダの中身をリポジトリ直下にアップロードします。
   index.html、app.js、style.css、manifest.webmanifest、sw.js、iconsフォルダが直下に並ぶ状態にします。
4. Commit changesします。
5. リポジトリの Settings → Pages を開きます。
6. Build and deployment の Source を「Deploy from a branch」にします。
7. Branchを「main」、フォルダを「/(root)」にして Save。
8. 数分待ち、表示された https://ユーザー名.github.io/otoku-checker/ をスマホで開きます。

【Android】
Chromeで公開URLを開き、メニュー（︙）→「アプリをインストール」または「ホーム画面に追加」。

【iPhone】
Safariで公開URLを開き、共有ボタン →「ホーム画面に追加」。

【注意】
・比較履歴はその端末・ブラウザ内に保存されます。別端末との同期はしません。
・ポイント還元は概算です。ポイントの上限、対象外商品、付与条件などは反映していません。
・割引率は商品1パックごと、クーポン値引きも1パックごとに適用する想定です。送料は合計に1回加算します。
・この版ではg同士、mL同士、個数同士を比較します。kg/Lの値はg/mLに換算して入力してください。
