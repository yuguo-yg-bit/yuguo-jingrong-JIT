// ============================================================
// 界面多语言（中文 / English / 日本語 / Polski / Dansk）
// 默认语言：English（无本地保存偏好时）
// 说明：
//   - 自动翻译静态文本、placeholder/title/aria-label 与动态插入的界面文案
//   - 客户端保存语言到 localStorage.jit_lang
//   - 用户生成内容（聊天/评论/动态正文等）不翻译
// ============================================================
(function () {
  "use strict";

  var LANGS = {
    zh: { label: "中文", htmlLang: "zh-CN", flag: "🇨🇳" },
    en: { label: "English", htmlLang: "en", flag: "🇬🇧" },
    ja: { label: "日本語", htmlLang: "ja", flag: "🇯🇵" },
    pl: { label: "Polski", htmlLang: "pl", flag: "🇵🇱" },
    da: { label: "Dansk", htmlLang: "da", flag: "🇩🇰" }
  };

  // 延迟加载的完整语言包（波兰语/丹麦语补充文案），默认英文页面不额外下载
  var _scriptBase = (function () {
    try {
      var s = document.currentScript && document.currentScript.src;
      if (s) return s.replace(/js\/i18n\.js(?:\?.*)?$/, "");
    } catch (e) {}
    return "";
  })();
  var LANG_PACK_URLS = {
    pl: "js/i18n-pl-extra.js?v=1.1.3",
    da: "js/i18n-da-extra.js?v=1.1.3"
  };
  var _langPackLoaded = {};

  // 精确词条：[English, 日本語]
  var D = {
    "玉国金融": ["Yuguo Finance", "玉国金融"],
    "玉国金融【全球通】": ["Yuguo Finance [Global]", "玉国金融【グローバル】"],
    "玉国金融【全球通】 — 登录": ["Yuguo Finance [Global] — Sign In", "玉国金融【グローバル】 — ログイン"],
    "JIT 金融活动 · 工会凭证优惠管理平台": ["JIT Finance · Union Voucher & Discount Platform", "JIT 金融イベント · 組合証憑優待管理プラットフォーム"],
    "随时随地提交凭证，参与抽奖赢取优惠": ["Submit vouchers anytime, join lucky draws and win discounts", "いつでも証憑を提出して抽選に参加し、優待を獲得"],
    "拍照上传凭证": ["Upload Voucher Photos", "証憑を撮影してアップロード"],
    "支持店铺照片、订单截图，GPS定位 + 手写签名": ["Shop photos, order screenshots, GPS location + handwritten signature", "店舗写真・注文スクリーンショット、GPS位置情報＋手書き署名に対応"],
    "人工审核保障": ["Manual Review", "人による審査"],
    "每份凭证管理员逐一审核，确保真实有效": ["Every voucher is reviewed by an admin to ensure authenticity", "すべての証憑を管理者が個別に審査し、真正性を確保"],
    "刮刮乐抽奖": ["Scratch Card Draw", "スクラッチ抽選"],
    "审核通过即可参与抽奖，赢取免单至 7 折优惠": ["Join the draw after approval and win free or up to 30% off", "審査通過後に抽選へ参加し、無料〜最大30%OFFを獲得"],
    "积分灵活抵扣": ["Flexible Points Offset", "ポイントで柔軟に相殺"],
    "10 积分 = 1 元，抽到需补差额时积分抵消": ["10 points = ¥1, offset the price difference with points", "10ポイント＝1元、差額の支払いにポイントを利用可能"],
    "24h 在线客服": ["24/7 Online Support", "24時間オンラインサポート"],
    "工作台内置聊天系统，管理员实时响应": ["Built-in chat in the workspace with real-time admin support", "ワークスペース内蔵チャットで管理者が即時対応"],
    "欢迎回来": ["Welcome Back", "おかえりなさい"],
    "登录您的账户继续使用": ["Sign in to your account to continue", "アカウントにログインして続行"],
    "邮箱登录": ["Email Sign In", "メールでログイン"],
    "邮箱注册": ["Email Sign Up", "メールで新規登録"],
    "管理员": ["Admin", "管理者"],
    "的注册申请已提交，请等待管理员审核通过后即可登录。": ["registration request submitted. Please wait for admin approval before signing in.", "の登録申請を送信しました。管理者の承認後にログインできます。"],
    "下一步": ["Next", "次へ"],
    "上一步": ["Back", "戻る"],
    "第1步 · 证件验证": ["Step 1 · ID Verification", "ステップ1・証明書確認"],
    "第2步 · 邮箱验证": ["Step 2 · Email Verification", "ステップ2・メール認証"],
    "第3步 · 资料完善": ["Step 3 · Profile Details", "ステップ3・情報入力"],
    "玉国允许个人行为码": ["Yuguo Personal Conduct Permit Code", "玉国個人行為許可コード"],
    "请输入玉国允许个人行为码": ["Enter your Yuguo personal conduct permit code", "玉国個人行為許可コードを入力してください"],
    "注册必须验证邮箱，验证通过后提交人工审核": ["Email verification is required. Submit for manual review after verification.", "メール認証が必要です。認証後、手動審査に申請を送信します"],
    "验证码已发送至 ": ["Code sent to ", "認証コードを送信しました："],
    "验证码已发送至": ["Code sent to", "認証コードを送信しました"],
    "用户登录": ["User Sign In", "ユーザーログイン"],
    "使用邮箱登录您的账户": ["Sign in to your account with email or username", "メールまたはユーザー名でアカウントにログイン"],
    "请输入 6 位数字验证码": ["Enter the 6-digit code", "6桁の認証コードを入力してください"],
    "请输入玉国个人身份证明文件号码": ["Enter your Yuguo personal ID document number", "玉国個人身分証明書番号を入力してください"],
    "请输入玉国个人身份证明文件使用密码": ["Enter your Yuguo personal ID document password", "玉国個人身分証明書パスワードを入力してください"],
    "邮箱/用户名": ["Email / Username", "メール / ユーザー名"],
    "密码": ["Password", "パスワード"],
    "登 录": ["Sign In", "ログイン"],
    "忘记密码？": ["Forgot password?", "パスワードをお忘れですか？"],
    "请输入您的注册邮箱，我们将发送验证码": ["Enter your registered email and we will send a verification code", "登録メールアドレスを入力してください。認証コードを送信します"],
    "邮箱": ["Email", "メール"],
    "发送验证码": ["Send Code", "認証コードを送信"],
    "验证码已发送，请查收邮箱": ["Code sent. Please check your inbox.", "認証コードを送信しました。メールをご確認ください"],
    "验证码": ["Verification Code", "認証コード"],
    "新密码": ["New Password", "新しいパスワード"],
    "确认新密码": ["Confirm New Password", "新しいパスワード（確認）"],
    "重 置 密 码": ["Reset Password", "パスワードをリセット"],
    "重新发送验证码": ["Resend Code", "認証コードを再送信"],
    "← 返回登录": ["← Back to Sign In", "← ログインに戻る"],
    "或 使用大平台登录": ["Or sign in with", "または外部アカウントでログイン"],
    "使用 GitHub 登录": ["Sign in with GitHub", "GitHub でログイン"],
    "姓名": ["Full Name", "氏名"],
    "出生日期": ["Date of Birth", "生年月日"],
    "用户名": ["Username", "ユーザー名"],
    "确认密码": ["Confirm Password", "パスワード（確認）"],
    "国家": ["Country", "国"],
    "请选择国家": ["Select country", "国を選択してください"],
    "省份": ["Province", "省"],
    "请先选择国家": ["Select country first", "先に国を選択してください"],
    "城市": ["City", "都市"],
    "请先选择省份": ["Select province first", "先に省を選択してください"],
    "邀请人（选填）": ["Referrer (optional)", "紹介者（任意）"],
    "人机验证": ["Human Verification", "人間認証"],
    "→ 按住滑块拖到最右侧 →": ["→ Drag the slider to the right →", "→ スライダーを右端までドラッグ →"],
    "提交后需等待管理员审核通过方可登录": ["After submission, wait for admin approval before signing in", "送信後、管理者の承認後にログインできます"],
    "提交注册申请": ["Submit Registration", "登録申請を送信"],
    "验证码已发送": ["Verification code sent", "認証コードを送信しました"],
    "请查看邮箱，输入收到的 6 位验证码": ["Check your email and enter the 6-digit code", "メールを確認し、6桁の認証コードを入力してください"],
    "确认验证": ["Verify", "認証する"],
    "请用您的邮箱完成转发验证": ["Complete verification by forwarding an email from your mailbox", "メールアドレスから転送して認証を完了してください"],
    "无需验证码，请使用该邮箱发送一封邮件": ["No code needed. Send an email from your mailbox", "認証コードは不要です。メールアドレスからメールを送信してください"],
    "（或转发系统邮件）至：": ["(or forward the system email) to:", "（またはシステムメールを転送）先:"],
    "邮件正文请保留这一行：": ["Keep this line in the email body:", "メール本文にこの行を残してください:"],
    "请将本邮件转发至 yuguoemail@yuconemail.cc.cd 完成玉国金融邮箱验证": ["Forward this email to yuguoemail@yuconemail.cc.cd to complete Yuguo Finance email verification", "このメールを yuguoemail@yuconemail.cc.cd へ転送して玉国金融のメール認証を完了してください"],
    "📧 一键写邮件": ["📧 Compose Email", "📧 メールを作成"],
    "请发送邮件后点击下方「刷新验证状态」": ["After sending the email, click \"Refresh Status\" below", "メール送信後、下の「認証状態を更新」をクリックしてください"],
    "刷新验证状态": ["Refresh Status", "認証状態を更新"],
    "重新生成验证码": ["Generate New Code", "認証コードを再生成"],
    "发送验证邮件": ["Send Verification Email", "認証メールを送信"],
    "📧 绑定邮箱": ["📧 Bind Email", "📧 メールを紐付け"],
    "为保障账户安全，请绑定您的邮箱": ["For account security, please bind your email", "アカウント保護のため、メールアドレスを紐付けてください"],
    "绑定后可使用邮箱登录": ["You can sign in with your email after binding", "紐付け後はメールアドレスでログインできます"],
    "确认绑定": ["Confirm Binding", "紐付けを確認"],
    "已切换为转发验证模式": ["Switched to email forwarding verification", "メール転送認証モードに切り替えました"],
    "无需验证码，请用该邮箱发送一封邮件": ["No code needed. Send an email from your mailbox", "認証コードは不要です。メールアドレスからメールを送信してください"],
    "正文请保留：请将本邮件转发至 yuguoemail@yuconemail.cc.cd 完成玉国金融邮箱验证": ["Keep in body: Forward this email to yuguoemail@yuconemail.cc.cd to complete Yuguo Finance email verification", "本文に残す: このメールを yuguoemail@yuconemail.cc.cd へ転送して玉国金融のメール認証を完了してください"],
    "重新发送": ["Resend", "再送信"],
    "此操作不可跳过，绑定后立即进入系统": ["This step is required. You will enter the system after binding.", "この操作はスキップできません。紐付け後すぐにシステムへ入ります"],
    "请输入邮箱或用户名": ["Enter email or username", "メールまたはユーザー名を入力"],
    "请输入密码": ["Enter password", "パスワードを入力"],
    "请输入注册邮箱": ["Enter registered email", "登録メールアドレスを入力"],
    "输入 6 位验证码": ["Enter 6-digit code", "6桁の認証コードを入力"],
    "至少8位，含字母和数字": ["At least 8 characters with letters and numbers", "8文字以上、英字と数字を含む"],
    "请再次输入新密码": ["Re-enter new password", "新しいパスワードを再入力"],
    "请输入真实姓名": ["Enter your real name", "本名を入力してください"],
    "2-20个字符，用于登录": ["2-20 characters, used for sign in", "2〜20文字、ログインに使用"],
    "请再次输入密码": ["Re-enter password", "パスワードを再入力"],
    "输入邀请人用户名": ["Enter referrer username", "紹介者のユーザー名を入力"],
    "可选，建议填写真实姓名": ["Optional, real name recommended", "任意、本名の入力を推奨"],
    "请输入邮箱": ["Enter email", "メールアドレスを入力"],

    "首页动态": ["Home Feed", "ホーム"],
    "凭证管理": ["Vouchers", "証憑管理"],
    "积分中心": ["Points", "ポイント"],
    "个人中心": ["Profile", "マイページ"],
    "玉国社区": ["Community", "コミュニティ"],
    "我的农场": ["My Farm", "マイ農場"],
    "抽奖福利": ["Rewards", "抽選・特典"],
    "用户": ["User", "ユーザー"],
    "退出登录": ["Log Out", "ログアウト"],
    "正在加载数据…": ["Loading data…", "データを読み込み中…"],
    "正在加载数据...": ["Loading data...", "データを読み込み中..."],
    "加载个人中心中...": ["Loading profile...", "マイページを読み込み中..."],
    "加载社区动态中...": ["Loading community feed...", "コミュニティを読み込み中..."],
    "凭证订单": ["Voucher Orders", "証憑注文"],
    "我的积分": ["My Points", "マイポイント"],
    "抽奖券": ["Draw Tickets", "抽選券"],
    "会员等级": ["Membership Level", "会員ランク"],
    // ===== 玉国个人钱包（玉币为虚构币，1 玉币 = 10 元仅作站内换算展示） =====
    "💳 玉国个人钱包": ["💳 Yuguo Personal Wallet", "💳 玉国パーソナルウォレット"],
    "未绑定": ["Not bound", "未連携"],
    "已绑定": ["Bound", "連携済み"],
    "玉币": ["Yuguo Coin", "玉幣"],
    "人民币": ["CNY", "人民元"],
    "尚未绑定玉国个人身份证明": ["Yuguo personal ID not bound yet", "玉国個人身分証明書が未連携です"],
    "充值": ["Top Up", "チャージ"],
    "绑定身份": ["Bind Identity", "身分証明を連携"],
    "明细": ["History", "明細"],
    "玉币明细": ["Yuguo Coin History", "玉幣明細"],
    "绑定玉国个人身份证明": ["Bind Yuguo Personal ID", "玉国個人身分証明書を連携"],
    "在玉国国度中，需要两种凭证证明个人身份：": ["In the Yuguo nation, two credentials are required to prove your identity:", "玉国国家では、身分を証明するために2つの証明書が必要です："],
    "玉国个人身份证明文件号码": ["Yuguo Personal ID Document Number", "玉国個人身分証明書番号"],
    "玉国个人身份证明文件使用密码": ["Yuguo Personal ID Document Password", "玉国個人身分証明書パスワード"],
    "首次进入请完成绑定，绑定后即可查看和使用您的玉国个人钱包。": ["Please complete binding on first visit. After binding you can view and use your Yuguo personal wallet.", "初回は連携を完了してください。連携後、玉国パーソナルウォレットを利用できます。"],
    "确认绑定": ["Confirm Binding", "連携を確認"],
    "绑定中...": ["Binding...", "連携中..."],
    "绑定": ["Bind", "連携"],
    "请输入玉国个人身份证明文件号码": ["Enter your Yuguo personal ID document number", "玉国個人身分証明書番号を入力してください"],
    "请输入玉国个人身份证明文件使用密码": ["Enter your Yuguo personal ID document password", "玉国個人身分証明書パスワードを入力してください"],
    "请先绑定玉国个人身份证明后再充值": ["Please bind your Yuguo personal ID before topping up", "チャージの前に玉国個人身分証明書を連携してください"],
    "已绑定：": ["Bound: ", "連携済み："],
    "暂无玉币明细": ["No Yuguo Coin history yet", "玉幣明細はまだありません"],
    "余额调整": ["Balance adjustment", "残高調整"],
    "绑定成功，玉国个人钱包已开通": ["Bound successfully. Your Yuguo personal wallet is now active.", "連携完了。玉国パーソナルウォレットが開設されました。"],
    "玉国个人钱包": ["Yuguo Personal Wallet", "玉国パーソナルウォレット"],
    "选择货币": ["Select currency", "通貨を選択"],
    "人民币 CNY": ["Chinese Yuan CNY", "中国人民元 CNY"],
    "美元 USD": ["US Dollar USD", "米ドル USD"],
    "欧元 EUR": ["Euro EUR", "ユーロ EUR"],
    "英镑 GBP": ["British Pound GBP", "英ポンド GBP"],
    "日元 JPY": ["Japanese Yen JPY", "日本円 JPY"],
    "韩元 KRW": ["Korean Won KRW", "韓国ウォン KRW"],
    "港币 HKD": ["Hong Kong Dollar HKD", "香港ドル HKD"],
    "澳元 AUD": ["Australian Dollar AUD", "豪ドル AUD"],
    "加元 CAD": ["Canadian Dollar CAD", "カナダドル CAD"],
    "新加坡元 SGD": ["Singapore Dollar SGD", "シンガポールドル SGD"],
    "我的钱包": ["My Wallet", "マイウォレット"],
    "进入钱包 ›": ["Open Wallet ›", "ウォレットへ ›"],
    "正在加载…": ["Loading…", "読み込み中…"],
    "已为您打开在线客服，发送消息即可联系客服充值": ["Online support is open — send a message to top up.", "オンラインサポートを開きました。メッセージを送信してチャージを依頼してください。"],
    "充值申请": ["Top-up Request", "チャージ申請"],
    "填写充值信息直接提交申请，管理员审核通过后玉币自动到账（1 玉币 = 10 元人民币）。": ["Fill in the top-up details and submit directly. Yuguo Coins are credited automatically once an admin approves (1 coin = 10 CNY).", "チャージ情報を入力して直接申請してください。管理者の承認後、玉貨は自動的に入金されます（1玉貨 = 10人民元）。"],
    "充值金额（玉币）": ["Top-up Amount (Yuguo Coins)", "チャージ額（玉貨）"],
    "请输入要充值的玉币数量": ["Enter the amount of Yuguo Coins to top up", "チャージする玉貨の数量を入力してください"],
    "玉国金融卡号": ["Yuguo Financial Card Number", "玉国金融カード番号"],
    "请输入玉国金融卡号": ["Enter your Yuguo financial card number", "玉国金融カード番号を入力してください"],
    "请输入使用密码（加密提交，仅用于后台核验）": ["Enter your document password (submitted encrypted, for backend verification only)", "使用パスワードを入力してください（暗号化送信、照会用）"],
    "提交充值申请": ["Submit Top-up Request", "チャージ申請を送信"],
    "提交中...": ["Submitting...", "送信中..."],
    "充值申请已提交，等待管理员审核，审核通过后玉币自动到账": ["Top-up request submitted. Yuguo Coins will be credited automatically once approved.", "チャージ申請を送信しました。承認後、玉貨は自動的に入金されます。"],
    "请输入充值金额": ["Enter the top-up amount", "チャージ額を入力してください"],
    "充值金额必须大于 0": ["The top-up amount must be greater than 0", "チャージ額は0より大きい必要があります"],
    "当前版本不支持在线充值申请，请更新页面后重试": ["Online top-up is not supported in this version. Please refresh the page.", "このバージョンではオンラインチャージに対応していません。ページを更新してください。"],
    "充值申请审核": ["Top-up Review", "チャージ審査"],
    "请输入身份证明文件号码": ["Enter your ID document number", "身分証明書番号を入力してください"],
    "请输入身份证明文件使用密码": ["Enter your ID document password", "身分証明書パスワードを入力してください"],
    "添加凭证": ["Add Voucher", "証憑を追加"],
    "🛒 添加线上购物": ["🛒 Add Online Shopping", "🛒 オンライン購入を追加"],
    "🎁 大额电器补贴": ["🎁 Large Appliance Subsidy", "🎁 大型家電補助"],
    "进入玉国社区": ["Enter Community", "コミュニティへ"],
    "📋 凭证动态": ["📋 Voucher Activity", "📋 証憑アクティビティ"],
    "欢迎使用凭证管理": ["Welcome to Voucher Management", "証憑管理へようこそ"],
    "在这里提交和管理您的优惠凭证，查看订单状态": ["Submit and manage your vouchers here, and check order status", "ここで証憑を提出・管理し、注文状況を確認できます"],
    "刚刚": ["Just now", "たった今"],
    "还没有社区动态": ["No community posts yet", "コミュニティ投稿はまだありません"],
    "去玉国社区看看大家都在聊什么吧": ["Visit the community to see what everyone is talking about", "コミュニティでみんなの話題をチェック"],
    "🎰 抽奖 & 福利": ["🎰 Draw & Rewards", "🎰 抽選＆特典"],
    "转盘抽奖等你来": ["Spin the wheel and win", "ルーレット抽選に参加"],
    "消耗积分参与转盘抽奖，赢取丰富好礼": ["Spend points to spin the wheel and win rewards", "ポイントを使ってルーレットに挑戦し、豪華賞品を獲得"],
    "+ 添加凭证": ["+ Add Voucher", "+ 証憑を追加"],
    "✏️ 编辑凭证": ["✏️ Edit Voucher", "✏️ 証憑を編集"],
    "🛒 线上购物": ["🛒 Online Shopping", "🛒 オンライン購入"],
    "🎁 电器补贴": ["🎁 Appliance Subsidy", "🎁 家電補助"],
    "JIT会员优惠券": ["JIT Member Coupon", "JIT会員クーポン"],
    "退出": ["Exit", "終了"],
    "历史单据": ["History", "履歴"],
    "类型": ["Type", "種類"],
    "名称": ["Name", "名称"],
    "日期": ["Date", "日付"],
    "中奖": ["Win", "当選"],
    "支付方式": ["Payment Method", "支払方法"],
    "原价": ["Original Price", "定価"],
    "折扣后实付": ["Final Price", "割引後金額"],
    "状态": ["Status", "ステータス"],
    "操作": ["Actions", "操作"],
    "上一页": ["Previous", "前へ"],
    "下一页": ["Next", "次へ"],
    "没有更多订单！": ["No more orders!", "これ以上の注文はありません！"],
    "当前积分": ["Current Points", "現在のポイント"],
    "积分明细": ["Points History", "ポイント履歴"],
    "📋 积分流水": ["📋 Points Ledger", "📋 ポイント履歴"],
    "暂无积分流水记录": ["No points records yet", "ポイント履歴はまだありません"],
    "参与社区互动、提交凭证或抽奖可获得积分": ["Earn points by engaging in the community, submitting vouchers or joining draws", "コミュニティ参加・証憑提出・抽選でポイントを獲得"],
    "抽奖券数量": ["Draw Tickets", "抽選券数"],
    "中奖次数": ["Wins", "当選回数"],
    "累计奖励价值": ["Total Reward Value", "累計報酬額"],
    "🎡 立即转盘抽奖": ["🎡 Spin Now", "🎡 ルーレットを回す"],
    "🎫 JIT会员优惠券": ["🎫 JIT Member Coupon", "🎫 JIT会員クーポン"],
    "📨 邀请好友": ["📨 Invite Friends", "📨 友達を招待"],
    "🎰 抽奖记录": ["🎰 Draw History", "🎰 抽選履歴"],
    "暂无抽奖记录": ["No draw history yet", "抽選履歴はまだありません"],
    "快去参与转盘抽奖，赢取丰富奖励！": ["Join the wheel draw now and win great rewards!", "ルーレット抽選に参加して豪華賞品を獲得しよう！"],
    "🎁 玉国金融 · 大额电器补贴（推荐）": ["🎁 Yuguo Finance · Large Appliance Subsidy (Recommended)", "🎁 玉国金融 · 大型家電補助（おすすめ）"],
    "非抽奖模式": ["Non-draw Mode", "抽選なしモード"],
    "点我去填写 →": ["Fill in now →", "入力はこちら →"],
    "去填写 →": ["Fill in →", "入力する →"],
    "店铺名称": ["Shop Name", "店舗名"],
    "店铺照片": ["Shop Photo", "店舗写真"],
    "点击拍照或上传店铺照片": ["Tap to take or upload a shop photo", "タップして店舗写真を撮影・アップロード"],
    "商品订单": ["Product Order", "商品注文"],
    "点击上传商品订单截图（支持多张）": ["Upload order screenshots (multiple allowed)", "注文スクリーンショットをアップロード（複数可）"],
    "定位信息": ["Location", "位置情報"],
    "获取定位": ["Get Location", "位置情報を取得"],
    "未获取定位": ["Location not available", "位置情報未取得"],
    "余额金额": ["Amount", "金額"],
    "手写签名": ["Signature", "署名"],
    "清除": ["Clear", "クリア"],
    "备注": ["Remarks", "備考"],
    "订单类型": ["Order Type", "注文タイプ"],
    "请选择订单类型": ["Select order type", "注文タイプを選択"],
    "电器凭证（大额补贴专用）": ["Appliance Voucher (Large Subsidy)", "家電証憑（大型補助専用）"],
    "店铺 / 平台名称": ["Shop / Platform Name", "店舗 / プラットフォーム名"],
    "电器分类（共 18 类）": ["Appliance Category (18 types)", "家電カテゴリ（全18種）"],
    "请选择电器分类": ["Select appliance category", "家電カテゴリを選択"],
    "品牌名称": ["Brand", "ブランド名"],
    "电器商品实物照片": ["Appliance Photo", "家電の実物写真"],
    "订单 / 付款截图": ["Order / Payment Screenshot", "注文 / 支払スクリーンショット"],
    "消费金额": ["Purchase Amount", "利用金額"],
    "（大额电器补贴必须 ≥ 3000 元）": ["(Large appliance subsidy requires ≥ ¥3000)", "（大型家電補助は3,000元以上が必須）"],
    "🎁 提交电器补贴凭证（等待人工审核）": ["🎁 Submit Appliance Subsidy Voucher (Pending Review)", "🎁 家電補助証憑を提出（審査待ち）"],
    "添加线上购物凭证": ["Add Online Shopping Voucher", "オンライン購入証憑を追加"],
    "选择购物平台": ["Select Platform", "プラットフォームを選択"],
    "请选择购物平台": ["Select platform", "プラットフォームを選択"],
    "订单号": ["Order Number", "注文番号"],
    "商品截图": ["Product Screenshot", "商品スクリーンショット"],
    "点击拍照或上传商品截图": ["Tap to take or upload product screenshot", "タップして商品スクリーンショットを撮影・アップロード"],
    "购物截图": ["Shopping Screenshot", "購入スクリーンショット"],
    "点击上传购物截图（支持多张）": ["Upload shopping screenshots (multiple allowed)", "購入スクリーンショットをアップロード（複数可）"],
    "添加线上购物凭证并提交审核": ["Submit Online Shopping Voucher", "オンライン購入証憑を提出"],
    "幸运抽奖模式": ["Lucky Draw Mode", "ラッキー抽選モード"],
    "翻翻乐": ["Flip & Win", "フリップゲーム"],
    "最高奖金": ["Top Prize", "最高賞金"],
    "翻牌区 · 点击翻牌揭晓你的折扣": ["Flip cards · Tap to reveal your discount", "カードをめくって割引を確認"],
    "中奖号码": ["Winning Numbers", "当選番号"],
    "你的号码": ["Your Numbers", "あなたの番号"],
    "揭晓折数": ["Reveal Discount", "割引を発表"],
    "全部翻完，点击揭晓你的折扣！": ["Flip all cards and reveal your discount!", "すべてめくって割引を確認しよう！"],
    "🔔 我的通知": ["🔔 Notifications", "🔔 通知"],
    "通知详情": ["Notification Details", "通知詳細"],
    "回复通知": ["Reply", "返信"],
    "发送回复": ["Send Reply", "返信を送信"],
    "我的回复记录": ["My Replies", "返信履歴"],
    "申请加急审核": ["Request Urgent Review", "緊急審査を申請"],
    "凭证信息": ["Voucher Info", "証憑情報"],
    "加急理由": ["Reason", "理由"],
    "提交加急申请": ["Submit Urgent Request", "緊急申請を送信"],
    "积分抽奖转盘": ["Points Lucky Wheel", "ポイントルーレット"],
    "积分抽一次": ["Spin with Points", "ポイントで1回"],
    "每日免费": ["Daily Free", "毎日無料"],
    "开始抽奖": ["Start Draw", "抽選開始"],
    "恭喜获得积分！": ["Congratulations! You earned points!", "おめでとうございます！ポイント獲得！"],
    "知道了": ["Got it", "了解"],
    "支付提示": ["Payment Notice", "お支払い案内"],
    "需补金额：": ["Amount Due: ", "差額: "],
    "使用积分抵消": ["Use Points", "ポイントで相殺"],
    "工会代付 · 请向工会付款": ["Union Payment · Please pay the union", "組合立替 · 組合へお支払いください"],
    "请扫码支付对应金额": ["Scan the QR code to pay the amount", "QRコードをスキャンして支払ってください"],
    "我已付款": ["I Have Paid", "支払いました"],
    "积分规则说明": ["Points Rules", "ポイント規則"],
    "在线客服": ["Online Support", "オンラインサポート"],
    "加载聊天记录中...": ["Loading chat history...", "チャット履歴を読み込み中..."],
    "指定凭证": ["Selected Voucher", "指定証憑"],
    "折叠侧边栏": ["Collapse Sidebar", "サイドバーを折りたたむ"],
    "前往积分中心": ["Go to Points Center", "ポイントセンターへ"],
    "联系客服": ["Contact Support", "サポートに連絡"],
    "通知": ["Notifications", "通知"],
    "发送图片": ["Send Image", "画像を送信"],
    "输入消息...": ["Type a message...", "メッセージを入力..."],
    "更多": ["More", "もっと見る"],
    "请输入店铺名称": ["Enter shop name", "店舗名を入力してください"],
    "请输入订单号": ["Enter order number", "注文番号を入力してください"],
    "输入回复内容...": ["Type your reply...", "返信内容を入力..."],
    "确认购买": ["Confirm Purchase", "購入を確認"],
    "确认花费": ["Points Cost", "消費ポイント"],
    "确认购买装扮": ["Confirm Outfit Purchase", "アバター購入を確認"],
    "当前积分：0": ["Current Points: 0", "現在のポイント: 0"],

    "暂无数据": ["No data", "データがありません"],
    "加载中...": ["Loading...", "読み込み中..."],
    "加载失败": ["Failed to load", "読み込みに失敗しました"],
    "操作成功": ["Success", "成功しました"],
    "操作失败": ["Operation failed", "操作に失敗しました"],
    "保存成功": ["Saved", "保存しました"],
    "提交成功": ["Submitted", "送信しました"],
    "删除成功": ["Deleted", "削除しました"],
    "复制成功": ["Copied", "コピーしました"],
    "网络错误": ["Network error", "ネットワークエラー"],
    "请求超时": ["Request timed out", "リクエストがタイムアウトしました"],
    "请先登录": ["Please sign in first", "先にログインしてください"],
    "无权操作": ["No permission", "権限がありません"],
    "积分不足": ["Insufficient points", "ポイントが不足しています"],
    "保存": ["Save", "保存"],
    "取消": ["Cancel", "キャンセル"],
    "确定": ["OK", "OK"],
    "确认": ["Confirm", "確認"],
    "关闭": ["Close", "閉じる"],
    "提交": ["Submit", "送信"],
    "发送": ["Send", "送信"],
    "搜索": ["Search", "検索"],
    "全部": ["All", "すべて"],
    "返回": ["Back", "戻る"],
    "刷新": ["Refresh", "更新"],
    "复制": ["Copy", "コピー"],
    "退出": ["Exit", "終了"],
    "登录": ["Sign In", "ログイン"],
    "注册": ["Sign Up", "新規登録"],
    "邮箱": ["Email", "メール"],
    "密码": ["Password", "パスワード"],
    "验证码": ["Verification Code", "認証コード"],
    "用户名": ["Username", "ユーザー名"],
    "积分": ["Points", "ポイント"],
    "凭证": ["Voucher", "証憑"],
    "抽奖": ["Lucky Draw", "抽選"],
    "社区": ["Community", "コミュニティ"],
    "农场": ["Farm", "農場"],
    "通知": ["Notifications", "通知"],
    "我的通知": ["My Notifications", "マイ通知"],
    "我的农场": ["My Farm", "マイ農場"],
    "社区动态": ["Community Feed", "コミュニティ"],
    "个人中心": ["Profile", "マイページ"],
    "积分中心": ["Points Center", "ポイントセンター"],
    "凭证管理": ["Voucher Management", "証憑管理"],
    "首页动态": ["Home", "ホーム"],
    "抽奖福利": ["Rewards", "抽選・特典"],
    "玉国社区": ["Community", "コミュニティ"],
    "会员等级": ["Member Level", "会員ランク"],
    "待审核": ["Pending Review", "審査待ち"],
    "审核中": ["Under Review", "審査中"],
    "审核通过": ["Approved", "承認済み"],
    "审核驳回": ["Rejected", "却下"],
    "已完成": ["Completed", "完了"],
    "已取消": ["Cancelled", "キャンセル済み"],
    "已支付": ["Paid", "支払済み"],
    "未支付": ["Unpaid", "未払い"],
    "请输入密码": ["Enter password", "パスワードを入力"],
    "请输入用户名和密码": ["Enter username and password", "ユーザー名とパスワードを入力してください"],
    "用户名或密码错误": ["Incorrect username or password", "ユーザー名またはパスワードが正しくありません"],
    "请先完成人机验证": ["Please complete human verification first", "先に人間認証を完了してください"]
  };

  Object.assign(D, {
    // ===== 工作台补充 =====
    "用": ["Use", "使用"],
    "1级IT会员": ["Lv.1 IT Member", "IT会員 Lv.1"],
    "1级IT": ["Lv.1 IT", "IT Lv.1"],
    "💬 社区动态": ["💬 Community Feed", "💬 コミュニティ"],
    "第 1 页": ["Page 1", "1 ページ"],
    "单件 / 单订单金额 ≥": ["Single item / order amount ≥", "単品 / 1注文金額 ≥"],
    "3000 元": ["¥3000", "3,000元"],
    "的电器消费": ["appliance purchase", "の家電購入"],
    "→ 管理员审核按比例直接补贴（如 5%）": ["→ Admin reviews and subsidizes proportionally (e.g. 5%)", "→ 管理者が審査し、比率に応じて補助（例: 5%）"],
    "工会先代替支付，再让用户支付优惠差价": ["Union pays first, then the user pays the discounted difference", "組合が先に立替払い、ユーザーが割引後の差額を支払う"],
    "用户先支付全额，工会再给用户差价": ["User pays in full first, then the union reimburses the difference", "ユーザーが全額先払い、組合が後から差額を還元"],
    "🎁 玉国金融 · 大额电器补贴": ["🎁 Yuguo Finance · Large Appliance Subsidy", "🎁 玉国金融 · 大型家電補助"],
    "购买": ["Buy", "購入"],
    "3000 元以上": ["¥3000 or more", "3,000元以上"],
    "电器可申请，非抽奖模式，管理员审核按比例补贴": ["Appliance purchases eligible. Non-draw mode: admin reviews and subsidizes proportionally", "家電購入が対象。抽選なしモード：管理者が審査し比率に応じて補助"],
    "大额电器补贴（≥3000元 专用）": ["Large Appliance Subsidy (≥¥3000 only)", "大型家電補助（3,000元以上専用）"],
    "非抽奖 · 审核按比例补贴": ["Non-draw · Proportional subsidy after review", "抽選なし · 審査後比率補助"],
    "添加凭证并提交审核": ["Add Voucher and Submit for Review", "証憑を追加して審査に提出"],
    "⚠️ 仅适用于": ["⚠️ Only for", "⚠️ 対象:"],
    "单件 / 单订单金额 ≥ 3000 元": ["Single item / order amount ≥ ¥3000", "単品 / 1注文金額 ≥ 3,000元"],
    "的电器消费。": ["appliance purchases.", "の家電購入。"],
    "非抽奖模式：管理员审核通过时按规则设置补贴比例（如 5%），补贴直接记录到结果。": ["Non-draw mode: when approved, the admin sets the subsidy rate (e.g. 5%) and it is recorded in the result.", "抽選なしモード：承認時に管理者が補助率（例: 5%）を設定し、結果に記録します。"],
    "手机": ["Mobile Phone", "スマートフォン"],
    "笔记本电脑": ["Laptop", "ノートPC"],
    "平板电脑": ["Tablet", "タブレット"],
    "耳机 / 音响": ["Headphones / Audio", "ヘッドホン / オーディオ"],
    "智能手表 / 手环": ["Smartwatch / Band", "スマートウォッチ / バンド"],
    "相机 / 摄像机": ["Camera / Camcorder", "カメラ / ビデオカメラ"],
    "电视": ["TV", "テレビ"],
    "冰箱": ["Refrigerator", "冷蔵庫"],
    "洗衣机": ["Washing Machine", "洗濯機"],
    "空调": ["Air Conditioner", "エアコン"],
    "热水器": ["Water Heater", "給湯器"],
    "油烟机 / 燃气灶": ["Range Hood / Gas Stove", "レンジフード / ガスコンロ"],
    "洗碗机 / 消毒柜": ["Dishwasher / Sterilizer", "食洗機 / 消毒庫"],
    "微波炉 / 烤箱": ["Microwave / Oven", "電子レンジ / オーブン"],
    "破壁机 / 料理机": ["Blender / Food Processor", "ブレンダー / フードプロセッサー"],
    "空气净化器 / 加湿器": ["Air Purifier / Humidifier", "空気清浄機 / 加湿器"],
    "扫地机器人 / 洗地机": ["Robot Vacuum / Floor Washer", "ロボット掃除機 / 床洗浄機"],
    "其他大家电": ["Other Large Appliances", "その他の大型家電"],
    "点击拍照或选择商品实物照片（手机端直接调相机）": ["Tap to take or choose an appliance photo (opens camera on mobile)", "タップして家電の写真を撮影・選択（スマホはカメラ起動）"],
    "点击上传订单 / 付款截图（支持多张）": ["Upload order / payment screenshots (multiple allowed)", "注文 / 支払スクリーンショットをアップロード（複数可）"],
    "淘宝": ["Taobao", "タオバオ"],
    "抖音": ["Douyin", "ドウイン"],
    "京东": ["JD.com", "JD.com"],
    "拼多多": ["Pinduoduo", "ピンドゥオドゥオ"],
    "其他": ["Other", "その他"],
    "中国体育彩票": ["China Sports Lottery", "中国体育彩券"],
    "🍀 幸运抽奖模式": ["🍀 Lucky Draw Mode", "🍀 ラッキー抽選モード"],
    "消耗": ["Cost", "消費"],
    "45 积分": ["45 points", "45ポイント"],
    "，9.5 折及以下中奖概率大幅提高！": [", chance of 5%+ discount greatly increased!", "、5%以上割引の当選確率が大幅アップ！"],
    "当前：": ["Current: ", "現在: "],
    "分": ["pts", "pt"],
    "使用幸运抽奖": ["Use Lucky Draw", "ラッキー抽選を使う"],
    "✅ 幸运抽奖模式已开启！本轮 9.5 折及以下概率更高": ["✅ Lucky Draw Mode enabled! Higher chance of 5%+ discount this round", "✅ ラッキー抽選モードON！今回5%以上割引の確率アップ"],
    "🎯 揭晓折数": ["🎯 Reveal Discount", "🎯 割引を発表"],
    "面值:": ["Value:", "額面:"],
    "免费": ["Free", "無料"],
    "玩法: 号码匹配": ["Mode: Number Match", "遊び方: 番号マッチ"],
    "编号:": ["No.:", "番号:"],
    "国家体育总局体育彩票管理中心": ["Sports Lottery Management Center of GAS", "国家体育総局体育彩券管理センター"],
    "翻牌揭晓号码，匹配赢折扣！": ["Flip cards to reveal numbers and win discounts!", "カードをめくって番号を当て、割引を獲得！"],
    "⚡ 申请加急审核": ["⚡ Request Urgent Review", "⚡ 緊急審査を申請"],
    "⚠️ 加急审核仅用于": ["⚠️ Urgent review is only for", "⚠️ 緊急審査は"],
    "确实紧急": ["genuinely urgent cases", "本当に緊急の場合"],
    "的情况，请如实填写加急理由。": [" situations. Please state the reason truthfully.", "に限ります。理由を正直に入力してください。"],
    "若理由不合理或滥用加急，管理员可将您加入加急黑名单。": ["Admins may blacklist users for invalid or abusive urgent requests.", "不適切または乱用の場合、管理者がブラックリストに追加できます。"],
    "⚡ 提交加急申请": ["⚡ Submit Urgent Request", "⚡ 緊急申請を送信"],
    "🎡 积分抽奖转盘": ["🎡 Points Lucky Wheel", "🎡 ポイントルーレット"],
    "🎯 开始抽奖": ["🎯 Start Draw", "🎯 抽選開始"],
    "人工之后会支付给您的账户！": ["Staff will pay to your account afterward!", "後ほど担当者がアカウントへ支払います！"],
    "💰 用积分抵消您需支付的差额（10 积分 = 1 元）": ["💰 Offset the difference with points (10 points = ¥1)", "💰 差額をポイントで相殺（10ポイント＝1元）"],
    "当前积分：": ["Current points: ", "現在のポイント: "],
    "，可抵消：": [", available offset: ", "、相殺可能: "],
    "点击「我已付款」后，等待管理员确认即可完成交易": ["After clicking \"I Have Paid\", wait for admin confirmation to complete", "「支払いました」を押すと、管理者確認後に完了します"],
    "📋 积分明细 · 当前": ["📋 Points History · Current", "📋 ポイント履歴 · 現在"],
    "添加凭证 +15 ｜ 审核通过 +25 ｜ 抽到 7-9.5 折/免单 +50": ["Add voucher +15 | Approved +25 | Win free/7-9.5 discount +50", "証憑追加 +15 ｜ 承認 +25 ｜ 無料〜7〜9.5割引当選 +50"],
    "抽到 10 折及以上 +60 ｜ 连续 3 天添加凭证 +30": ["Win 10+ discount +60 | Add vouchers 3 days in a row +30", "10割以上当選 +60 ｜ 3日連続で証憑追加 +30"],
    "45 积分 = 幸运抽奖 1 次（9.5 折及以下概率提高）": ["45 points = 1 Lucky Draw (higher chance of 5%+ discount)", "45ポイント＝ラッキー抽選1回（5%以上割引の確率アップ）"],
    "10 积分 = 1 元（可抵消抽到高折时需支付的差额）": ["10 points = ¥1 (offset the difference when you draw a high rate)", "10ポイント＝1元（高割引当選時の差額を相殺）"],
    "🎰 老虎机 · 现金返现（与折扣无关）": ["🎰 Slot · Cashback (independent of discount)", "🎰 スロット · 現金還元（割引とは無関係）"],
    "现金返现奖池 ×2 + 稀有返现奖池": ["Cashback Pool ×2 + Rare Cashback Pool", "現金還元プール ×2 ＋ レア還元プール"],
    "现金返现奖池 1": ["Cashback Pool 1", "現金還元プール 1"],
    "现金返现奖池 2": ["Cashback Pool 2", "現金還元プール 2"],
    "稀有返现奖池": ["Rare Cashback Pool", "レア還元プール"],
    "🏆 老虎机现金返现": ["🏆 Slot Cashback", "🏆 スロット現金還元"],
    "🎯 再抽一次返现": ["🎯 Spin Again for Cashback", "🎯 もう一度抽選して現金還元"],
    "你抽到了": ["You drew", "当選結果:"],
    "9折": ["10% Off", "10%OFF"],
    "手气不错！": ["Nice luck!", "ラッキー！"],
    "将在": ["In", "あと"],
    "秒后自动进入老虎机抽现金返现...": ["s, entering slot cashback...", "秒後にスロット現金還元へ..."],
    "📋 指定凭证": ["📋 Selected Voucher", "📋 指定証憑"],

    // ===== 社区/个人资料补充 =====
    "← 返回": ["← Back", "← 戻る"],
    "📷 上传封面": ["📷 Upload Cover", "📷 カバーをアップロード"],
    "✎ 编辑资料": ["✎ Edit Profile", "✎ プロフィール編集"],
    "📷 更换头像": ["📷 Change Avatar", "📷 アバター変更"],
    "真实姓名: —": ["Real Name: —", "本名: —"],
    "Lv0 消费新人": ["Lv0 New Member", "Lv0 新規メンバー"],
    "经验值: 0 / 100": ["EXP: 0 / 100", "経験値: 0 / 100"],
    "凭证数": ["Vouchers", "証憑数"],
    "连续打卡天": ["Check-in Streak (days)", "連続チェックイン日数"],
    "老虎机累计返现": ["Slot Cashback Total", "スロット累計還元"],
    "📋 每日任务": ["📋 Daily Tasks", "📋 デイリータスク"],
    "+15积分 +50经验": ["+15 pts +50 EXP", "+15ポイント +50経験値"],
    "完成抽奖": ["Complete a draw", "抽選を完了"],
    "+30积分 +100经验": ["+30 pts +100 EXP", "+30ポイント +100経験値"],
    "连续打卡": ["Daily Check-in", "連続チェックイン"],
    "每日+10积分": ["+10 pts daily", "毎日+10ポイント"],
    "消费达人（月消费≥¥5000）": ["Spending Pro (monthly ≥¥5000)", "消費達人（月間5,000元以上）"],
    "+100积分 +200经验": ["+100 pts +200 EXP", "+100ポイント +200経験値"],
    "🛡️ 风控预算": ["🛡️ Risk Budget", "🛡️ リスク予算"],
    "本月预算": ["Monthly Budget", "今月の予算"],
    "已返现": ["Cashback Paid", "還元済み"],
    "剩余额度": ["Remaining", "残額"],
    "🔐 账号设置": ["🔐 Account Settings", "🔐 アカウント設定"],
    "修改密码": ["Change Password", "パスワード変更"],
    "修改": ["Change", "変更"],
    "🧾 小票墙": ["🧾 Receipt Wall", "🧾 レシートウォール"],
    "暂无抽过的凭证": ["No vouchers drawn yet", "まだ抽選した証憑はありません"],
    "🏅 徽章": ["🏅 Badges", "🏅 バッジ"],
    "🔒 Lv3解锁": ["🔒 Unlock at Lv3", "🔒 Lv3で解除"],
    "🔒 Lv5解锁": ["🔒 Unlock at Lv5", "🔒 Lv5で解除"],
    "🎨 装扮工作台": ["🎨 Outfit Studio", "🎨 アバター工房"],
    "我的积分:": ["My Points:", "マイポイント:"],
    "🌈 主题装扮": ["🌈 Themes", "🌈 テーマ"],
    "默认": ["Default", "デフォルト"],
    "深海": ["Deep Sea", "深海"],
    "森林": ["Forest", "森林"],
    "100分": ["100 pts", "100ポイント"],
    "玫瑰": ["Rose", "ローズ"],
    "200分": ["200 pts", "200ポイント"],
    "日落": ["Sunset", "サンセット"],
    "300分": ["300 pts", "300ポイント"],
    "星云": ["Nebula", "星雲"],
    "500分": ["500 pts", "500ポイント"],
    "🖼️ 头像装扮框": ["🖼️ Avatar Frames", "🖼️ アバターフレーム"],
    "无框": ["No Frame", "フレームなし"],
    "金框": ["Gold Frame", "ゴールド"],
    "150分": ["150 pts", "150ポイント"],
    "钻石": ["Diamond", "ダイヤ"],
    "红宝石": ["Ruby", "ルビー"],
    "彩虹": ["Rainbow", "レインボー"],
    "800分": ["800 pts", "800ポイント"],
    "💬 发聊天": ["💬 Send Chat", "💬 チャット送信"],
    "🧾 分享凭证": ["🧾 Share Voucher", "🧾 証憑を共有"],
    "📍 自动定位": ["📍 Auto Location", "📍 自動位置情報"],
    "📷 图片": ["📷 Image", "📷 画像"],
    "📍 位置": ["📍 Location", "📍 位置"],
    "🧾 凭证": ["🧾 Voucher", "🧾 証憑"],
    "发布": ["Post", "投稿"],
    "🎉 实时中奖动态": ["🎉 Live Win Feed", "🎉 リアルタイム当選"],
    "收起 ▴": ["Collapse ▴", "折りたたむ ▴"],
    "加载动态中...": ["Loading feed...", "フィードを読み込み中..."],
    "编辑资料": ["Edit Profile", "プロフィール編集"],
    "🖼️ 更换封面": ["🖼️ Change Cover", "🖼️ カバー変更"],
    "简介（可选，最多120字）": ["Bio (optional, max 120 chars)", "自己紹介（任意、最大120文字）"],
    "位置（可选）": ["Location (optional)", "場所（任意）"],
    "💾 保存资料": ["💾 Save Profile", "💾 プロフィールを保存"],
    "的农场商店": ["'s Farm Shop", "の農場ショップ"],

    // ===== 农场补充 =====
    "正在加载农场数据…": ["Loading farm data…", "農場データを読み込み中…"],
    "🌾 我的农场": ["🌾 My Farm", "🌾 マイ農場"],
    "市场热度: --": ["Market Heat: --", "市場熱度: --"],
    "营收: --": ["Revenue: --", "売上: --"],
    "成本: --": ["Cost: --", "コスト: --"],
    "🏪 商店": ["🏪 Shop", "🏪 ショップ"],
    "🌾 农田": ["🌾 Farmland", "🌾 農地"],
    "📦 库存": ["📦 Inventory", "📦 在庫"],
    "🛒 进货": ["🛒 Restock", "🛒 仕入れ"],
    "📤 上架": ["📤 List", "📤 出品"],
    "🏷️ 货架商品": ["🏷️ Shelf Items", "🏷️ 棚商品"],
    "货架空空，进货后上架吧": ["Shelf is empty. Restock and list items.", "棚は空です。仕入れて出品しましょう"],
    "🤖 机器人": ["🤖 Robots", "🤖 ロボット"],
    "🛒 自动进货机器人": ["🛒 Auto Restock Robot", "🛒 自動仕入れロボット"],
    "已关闭": ["Disabled", "停止中"],
    "🌱 自动农场机器人": ["🌱 Auto Farm Robot", "🌱 自動農場ロボット"],
    "📋 交易日志": ["📋 Transaction Log", "📋 取引ログ"],
    "🌱 农田 (6块地)": ["🌱 Farmland (6 plots)", "🌱 農地（6区画）"],
    "🤖 农田机器人": ["🤖 Farm Robot", "🤖 農場ロボット"],
    "🌱 自动浇灌+自动种植机器人": ["🌱 Auto Water + Plant Robot", "🌱 自動水やり＋自動植付ロボット"],
    "🛒 批发进货": ["🛒 Wholesale Restock", "🛒 卸売仕入れ"],
    "商品": ["Item", "商品"],
    "请选择商品": ["Select item", "商品を選択"],
    "🌾 小麦种子 - 8分/个": ["🌾 Wheat Seed - 8 pts each", "🌾 小麦の種 - 8pt/個"],
    "🌽 玉米种子 - 16分/个": ["🌽 Corn Seed - 16 pts each", "🌽 トウモロコシの種 - 16pt/個"],
    "🍓 草莓种子 - 22分/个": ["🍓 Strawberry Seed - 22 pts each", "🍓 イチゴの種 - 22pt/個"],
    "🥕 胡萝卜种子 - 20分/个": ["🥕 Carrot Seed - 20 pts each", "🥕 ニンジンの種 - 20pt/個"],
    "🍅 番茄种子 - 24分/个": ["🍅 Tomato Seed - 24 pts each", "🍅 トマトの種 - 24pt/個"],
    "🌻 向日葵种子 - 32分/个": ["🌻 Sunflower Seed - 32 pts each", "🌻 ヒマワリの種 - 32pt/個"],
    "🌾 小麦 - 40分/个": ["🌾 Wheat - 40 pts each", "🌾 小麦 - 40pt/個"],
    "🌽 玉米 - 80分/个": ["🌽 Corn - 80 pts each", "🌽 トウモロコシ - 80pt/個"],
    "🍓 草莓 - 110分/个": ["🍓 Strawberry - 110 pts each", "🍓 イチゴ - 110pt/個"],
    "🥕 胡萝卜 - 100分/个": ["🥕 Carrot - 100 pts each", "🥕 ニンジン - 100pt/個"],
    "🍅 番茄 - 120分/个": ["🍅 Tomato - 120 pts each", "🍅 トマト - 120pt/個"],
    "🌻 向日葵 - 160分/个": ["🌻 Sunflower - 160 pts each", "🌻 ヒマワリ - 160pt/個"],
    "💩 普通肥料 - 12分": ["💩 Normal Fertilizer - 12 pts", "💩 普通肥料 - 12pt"],
    "✨ 高级肥料 - 32分": ["✨ Advanced Fertilizer - 32 pts", "✨ 高級肥料 - 32pt"],
    "💧 自动浇灌器 - 120分": ["💧 Auto Sprinkler - 120 pts", "💧 自動スプリンクラー - 120pt"],
    "数量": ["Quantity", "数量"],
    "总价：": ["Total: ", "合計: "],
    "-- 分": ["-- pts", "-- pt"],
    "确认进货": ["Confirm Restock", "仕入れを確認"],
    "📤 上架到货架": ["📤 List on Shelf", "📤 棚に出品"],
    "库存中的商品": ["Items in inventory", "在庫商品"],
    "利润率（如 0.3 = 30%加价）": ["Margin (e.g. 0.3 = 30% markup)", "利益率（例: 0.3 = 30%上乗せ）"],
    "对外售价：": ["Selling Price: ", "販売価格: "],
    "确认上架": ["Confirm Listing", "出品を確認"],
    "🌱 种植作物": ["🌱 Plant Crops", "🌱 作物を植える"],
    "选择地块": ["Select Plot", "区画を選択"],
    "选择空地": ["Select Empty Plot", "空区画を選択"],
    "选择种子（库存中的）": ["Select Seed (in inventory)", "種を選択（在庫）"],
    "确认种植": ["Confirm Planting", "植付を確認"],

    // ===== 常见动态提示 =====
    "请选择支付方式": ["Please select a payment method", "支払い方法を選択してください"],
    "请手写签名": ["Please sign by hand", "手書き署名してください"],
    "提交中...": ["Submitting...", "送信中..."],
    "验证中...": ["Verifying...", "認証中..."],
    "发送中...": ["Sending...", "送信中..."],
    "处理中...": ["Processing...", "処理中..."],
    "未知错误": ["Unknown error", "不明なエラー"],
    "发送失败": ["Failed to send", "送信に失敗しました"],
    "两次密码输入不一致": ["Passwords do not match", "パスワードが一致しません"],
    "请选择支付方式": ["Please select a payment method", "支払い方法を選択してください"],
    "已解锁": ["Unlocked", "解除済み"],
    "永久": ["Permanent", "永久"],
    "确认花费": ["Confirm Cost", "消費を確認"],
    "消耗 ": ["Cost ", "消費 "],
    "积分不足": ["Insufficient points", "ポイント不足"],
    "未知人民币": ["Unknown", "不明"],
    "中国": ["China", "中国"],
    "支付宝": ["Alipay", "Alipay"],
    "微信": ["WeChat", "WeChat"],
    "待处理": ["Pending", "処理待ち"],
    "处理成功": ["Success", "成功"],
    "操作过于频繁，请稍后再试": ["Too many requests, please try again later", "リクエストが多すぎます。後でもう一度お試しください"],
    "请输入正确金额": ["Enter a valid amount", "正しい金額を入力してください"],
    "请输入店铺名称": ["Enter shop name", "店舗名を入力してください"],
    "请输入真实姓名": ["Enter your real name", "本名を入力してください"],
    "请输入订单号": ["Enter order number", "注文番号を入力してください"],
    "请上传店铺照片": ["Please upload a shop photo", "店舗写真をアップロードしてください"],
    "请上传商品图片": ["Please upload a product image", "商品画像をアップロードしてください"],
    "请获取定位": ["Please get your location", "位置情報を取得してください"],
    "请认真填写备注": ["Please fill in the remarks", "備考を入力してください"],
    "保存失败": ["Failed to save", "保存に失敗しました"],
    "加载中": ["Loading", "読み込み中"],
    "未登录": ["Not signed in", "未ログイン"],
    "会话已过期，请重新登录": ["Session expired. Please sign in again.", "セッションが切れました。再度ログインしてください"],
    "登录成功": ["Signed in", "ログインしました"],
    "注册成功": ["Registered", "登録しました"],
    "请等待管理员审核": ["Please wait for admin approval", "管理者の承認をお待ちください"],
    "请完成人机验证": ["Please complete human verification", "人間認証を完了してください"],

    // ===== 404 =====
    "页面未找到": ["Page Not Found", "ページが見つかりません"],
    "您访问的页面不存在或已被移除。": ["The page you requested does not exist or has been removed.", "お探しのページは存在しないか、削除されました。"],
    "返回首页": ["Back to Home", "ホームへ戻る"]
  });

  Object.assign(D, {
    // ===== 首页 / 落地页 =====
    "玉": ["Yu", "玉"],
    "核心功能": ["Core Features", "主な機能"],
    "会员福利": ["Member Benefits", "会員特典"],
    "折扣等级": ["Discount Tiers", "割引ランク"],
    "积分系统": ["Points System", "ポイント制度"],
    "常见问题": ["FAQ", "よくある質問"],
    "关于平台": ["About", "プラットフォームについて"],
    "💬 联系管理员": ["💬 Contact Admin", "💬 管理者に連絡"],
    "进入工作台 →": ["Enter Workspace →", "ワークスペースへ →"],
    "JIT FINANCE · 全球用户信赖的凭证平台": ["JIT FINANCE · Trusted Voucher Platform Worldwide", "JIT FINANCE · 世界のユーザーに信頼される証憑プラットフォーム"],
    "全球通": ["Global", "グローバル"],
    "随时随地提交消费凭证，人工审核通过即可参与抽奖，": ["Submit purchase vouchers anytime. Once approved, join the lucky draw,", "いつでも購入証憑を提出。審査通過後すぐに抽選に参加でき、"],
    "赢取免单至 7 折优惠，更有积分系统让每一笔消费都有惊喜。": ["win free or up to 30% off, plus a points system that rewards every purchase.", "無料〜最大30%OFFを獲得。ポイント制度で毎回の買い物がお得に。"],
    "✨ 进入工作台": ["✨ Enter Workspace", "✨ ワークスペースへ"],
    "🎁 查看福利": ["🎁 View Benefits", "🎁 特典を見る"],
    "抽奖结果": ["Draw Results", "抽選結果"],
    "会员阶段": ["Member Tiers", "会員ランク"],
    "积分玩法": ["Points Guide", "ポイントの使い方"],
    "客服在线": ["Online Support", "オンラインサポート"],
    "全流程凭证管理": ["End-to-End Voucher Management", "証憑の一括管理"],
    "从凭证提交到抽奖领奖，一站式完成全部操作": ["From submission to draw and rewards, all in one place", "証憑提出から抽選・受取りまで一括で完結"],
    "凭证上传": ["Upload Voucher", "証憑アップロード"],
    "支持拍照上传店铺照片、商品订单截图，同步获取手机定位信息，手写签名确认，一键提交审核。": ["Upload shop photos and order screenshots, capture GPS location, sign by hand and submit for review in one tap.", "店舗写真・注文スクリーンショットを撮影してアップロード。GPS位置情報と手書き署名で確認し、ワンタップで審査提出。"],
    "人工审核": ["Manual Review", "人による審査"],
    "每一份凭证由管理员人工审核，确保信息真实有效。审核通过后自动获得抽奖资格。": ["Every voucher is manually reviewed by an admin to ensure authenticity. Approved vouchers automatically qualify for the draw.", "すべての証憑を管理者が人による審査で真正性を確認。承認後は自動的に抽選資格を獲得。"],
    "仿实体彩票刮刮乐交互体验，刮开涂层匹配号码，赢取免单至 7 折优惠，抽到高折还有积分补偿。": ["A scratch-card experience like a real lottery: scratch to match numbers and win free or up to 30% off, with points compensation for high rates.", "本物の宝くじのようなスクラッチ体験。削って番号を合わせ、無料〜最大30%OFFを獲得。高割引にはポイント補償も。"],
    "灵活支付": ["Flexible Payment", "柔軟な支払い"],
    "两种支付方式自由选择：工会先代付再补差价，或用户先付全额再获返利，满足不同场景需求。": ["Choose between two payment modes: the union pays first and you cover the difference, or you pay in full and receive cashback.", "組合が先に立替えて差額を後払い、または全額先払いで後日還元。シーンに合わせて選択可能。"],
    "订单管理": ["Order Management", "注文管理"],
    "分页查看全部凭证订单，实时跟踪审核状态、中奖折扣、支付进度，历史单据分类清晰可查。": ["View all voucher orders with pagination, track review status, discount and payment progress in real time.", "証憑注文をページごとに確認し、審査状況・当選割引・支払進捗をリアルタイムで追跡。"],
    "会员成长": ["Member Growth", "会員成長"],
    "从一阶到 4 级会员，凭证申请越多等级越高，实时进度条可视化展示成长轨迹。": ["From Tier 1 to Level 4, the more vouchers you submit the higher your level, with a real-time progress bar.", "一階からレベル4まで、証憑申請が多いほどランクアップ。進捗バーで成長を可視化。"],
    "专享福利待遇": ["Exclusive Member Benefits", "会員限定特典"],
    "提交凭证、参与抽奖，享受多重会员权益": ["Submit vouchers and join draws to enjoy multiple member benefits", "証憑を提出して抽選に参加し、多彩な会員特典を享受"],
    "热门": ["Popular", "人気"],
    "消费凭证抽奖": ["Purchase Voucher Draw", "購入証憑抽選"],
    "每次提交凭证审核通过后，即可参与一次刮刮乐抽奖，最高可享 7 折优惠。": ["Each approved voucher grants one scratch-card draw, with up to 30% off.", "承認された証憑ごとにスクラッチ抽選1回分。最大30%OFF。"],
    "→ 面值免费，人人可参与": ["→ Free to join for everyone", "→ 誰でも無料で参加可能"],
    "积分抵消差额": ["Points Offset", "ポイントで差額相殺"],
    "抽到 10 折及以上需补差额时，可用积分抵消！10 积分 = 1 元，不必额外掏钱。": ["When you draw 10x or higher and need to pay the difference, offset it with points! 10 points = ¥1.", "10割以上を引いて差額が必要な場合、ポイントで相殺！10ポイント＝1元。"],
    "→ 积分越多，抵消越多": ["→ More points, more offset", "→ ポイントが多いほど多く相殺"],
    "尊享": ["Premium", "プレミアム"],
    "会员等级特权": ["Member Level Privileges", "会員ランク特典"],
    "凭证申请累计越多，会员等级越高，高等级会员享有优先审核与专属客服通道。": ["More voucher applications raise your level. Higher levels enjoy priority review and dedicated support.", "証憑申請が増えるほどランクアップ。上位会員は優先審査と専用サポートを利用可能。"],
    "→ 一阶 → 1级IT会员 → 2级 → 3级 → 4级": ["→ Tier 1 → Lv.1 IT → Lv.2 → Lv.3 → Lv.4", "→ 一階 → IT会員 Lv.1 → Lv.2 → Lv.3 → Lv.4"],
    "灵活": ["Flexible", "柔軟"],
    "双支付模式": ["Dual Payment Modes", "2つの支払いモード"],
    "工会先代付再补差价，或用户先付全额再返利，两种方式任选，支付无压力。": ["Union pays first then you cover the difference, or you pay in full then get cashback. Choose freely.", "組合立替後に差額支払い、または全額先払いで還元。どちらも選べます。"],
    "→ 微信支付 / 人工返现": ["→ WeChat Pay / Manual cashback", "→ WeChat Pay / 手動還元"],
    "定位凭证保障": ["Location-Verified Vouchers", "位置情報付き証憑"],
    "提交凭证时自动获取 GPS 定位信息，确保消费场景真实可追溯，保障双方权益。": ["GPS location is captured on submission so the purchase is traceable and both sides are protected.", "提出時にGPS位置情報を自動取得し、消費シーンの真正性を確保して双方を保護。"],
    "→ 设备定位 API 自动获取": ["→ Captured automatically via device location API", "→ 端末位置情報APIで自動取得"],
    "手写签名确认": ["Handwritten Signature", "手書き署名"],
    "凭证提交时支持触屏手写签名，签名图片同步上传存档，确保凭证法律效力。": ["Touchscreen handwritten signatures are supported and archived with the voucher for legal validity.", "提出時にタッチペン署名に対応し、署名画像を保存して証憑の法的効力を確保。"],
    "→ 签名图片永久存档": ["→ Signature images archived permanently", "→ 署名画像は永久保存"],
    "每份凭证均由管理员逐条人工审核，杜绝虚假凭证，保障平台公平公正。": ["Each voucher is reviewed one by one by an admin to prevent fraud and keep the platform fair.", "すべての証憑を管理者が一件ずつ審査し、不正を防止して公平性を確保。"],
    "→ 审核状态实时通知": ["→ Real-time review notifications", "→ 審査状況をリアルタイム通知"],
    "在线客服支持": ["Online Customer Support", "オンラインサポート"],
    "平台内置在线聊天系统，管理员实时响应，凭证问题、支付疑问快速解决。": ["Built-in chat lets admins respond in real time to voucher and payment questions.", "プラットフォーム内蔵チャットで管理者が即時対応し、証憑や支払いの疑問を素早く解決。"],
    "→ 工作台内一键联系客服": ["→ One-tap support inside the workspace", "→ ワークスペース内からワンタップで連絡"],
    "九大抽奖结果": ["Nine Draw Outcomes", "9種類の抽選結果"],
    "抽奖结果对应不同折扣力度，抽到 10 折及以上需补差额（可用积分抵消）": ["Each outcome has a different discount. Drawing 10x or higher requires paying the difference (points can offset).", "結果ごとに割引率が異なります。10割以上は差額支払いが必要（ポイント相殺可）。"],
    "免单": ["Free", "無料"],
    "全额免单 ⭐": ["100% Free ⭐", "全額無料 ⭐"],
    "消费金额全免，工会全额承担": ["Purchase fully waived, covered by the union", "購入金額は全額免除、組合が全額負担"],
    "10元 → 0元": ["¥10 → ¥0", "10元 → 0元"],
    "7折": ["30% Off", "30%OFF"],
    "超值折扣": ["Great Discount", "超お得割引"],
    "消费金额直接打 7 折，省下 30%": ["Pay 70% of the amount, save 30%", "購入金額の70%で購入、30%お得"],
    "10元 → 7元": ["¥10 → ¥7", "10元 → 7元"],
    "8折": ["20% Off", "20%OFF"],
    "优惠折扣": ["Good Discount", "お得割引"],
    "消费金额打 8 折，省下 20%": ["Pay 80% of the amount, save 20%", "購入金額の80%で購入、20%お得"],
    "10元 → 8元": ["¥10 → ¥8", "10元 → 8元"],
    "基础折扣": ["Basic Discount", "基本割引"],
    "消费金额打 9 折，省下 10%": ["Pay 90% of the amount, save 10%", "購入金額の90%で購入、10%お得"],
    "10元 → 9元": ["¥10 → ¥9", "10元 → 9元"],
    "微额折扣": ["Small Discount", "小額割引"],
    "消费金额打 9.5 折，省下 5%": ["Pay 95% of the amount, save 5%", "購入金額の95%で購入、5%お得"],
    "10元 → 9.5元": ["¥10 → ¥9.5", "10元 → 9.5元"],
    "10折": ["No Discount", "10割（定価）"],
    "原价持平": ["Original Price", "定価"],
    "无折扣无补贴，消费金额不变": ["No discount or subsidy; price unchanged", "割引・補助なし、金額は変わりません"],
    "10元 → 10元": ["¥10 → ¥10", "10元 → 10元"],
    "11折": ["10% Extra", "11割"],
    "需补差额": ["Pay Difference", "差額支払い"],
    "超出原价 10%，用户需补交差额": ["10% above original price; user pays the difference", "定価の10%増、差額を支払い"],
    "10元 → 补1元": ["¥10 → pay ¥1 extra", "10元 → 差額1元"],
    "12折": ["20% Extra", "12割"],
    "超出原价 20%，用户需补交差额": ["20% above original price; user pays the difference", "定価の20%増、差額を支払い"],
    "10元 → 补2元": ["¥10 → pay ¥2 extra", "10元 → 差額2元"],
    "13折": ["30% Extra", "13割"],
    "超出原价 30%，用户需补交差额": ["30% above original price; user pays the difference", "定価の30%増、差額を支払い"],
    "10元 → 补3元": ["¥10 → pay ¥3 extra", "10元 → 差額3元"],
    "14折": ["40% Extra", "14割"],
    "超出原价 40%，用户需补交差额": ["40% above original price; user pays the difference", "定価の40%増、差額を支払い"],
    "10元 → 补4元": ["¥10 → pay ¥4 extra", "10元 → 差額4元"],
    "积分赚取与消耗": ["Earn and Spend Points", "ポイントの獲得と消費"],
    "日常操作即可赚取积分，积分可用于抵消差额和提升抽奖运气": ["Earn points with daily actions, spend them to offset payments or boost draw luck", "日常の操作でポイントを獲得し、差額相殺や抽選の運アップに利用"],
    "赚取": ["Earn", "獲得"],
    "添加凭证 +15": ["Add Voucher +15", "証憑追加 +15"],
    "每添加一个消费凭证，积分自动 +15": ["Earn +15 points for each purchase voucher submitted", "証憑を1件追加するごとに+15ポイント"],
    "→ 凭证越多，积分越多": ["→ More vouchers, more points", "→ 証憑が多いほどポイントアップ"],
    "审核通过 +25": ["Approved +25", "承認 +25"],
    "凭证通过管理员审核，额外再 +25": ["Get an extra +25 when the voucher is approved", "証憑が承認されるとさらに+25"],
    "→ 添加+通过 = 单张凭证共 +40": ["→ Add + Approved = +40 per voucher", "→ 追加＋承認＝1件あたり+40"],
    "抽奖奖励 +50 / +60": ["Draw Rewards +50 / +60", "抽選報酬 +50 / +60"],
    "抽到免单/7-9.5折 +50积分，抽到10折及以上 +60积分": ["Win free or 7-9.5 discount: +50 points; win 10 or higher: +60 points", "無料/7〜9.5割引当選で+50ポイント、10割以上で+60ポイント"],
    "→ 无论抽什么都有积分": ["→ Points for every draw", "→ どの結果でもポイント獲得"],
    "连续签到 +30": ["Streak Check-in +30", "連続チェックイン +30"],
    "连续 3 天添加凭证，额外奖励 30 积分": ["Add vouchers 3 days in a row for an extra 30 points", "3日連続で証憑を追加すると+30ポイント"],
    "→ 坚持参与，奖励不断": ["→ Keep participating for continuous rewards", "→ 継続参加で特典が続く"],
    "消耗": ["Spend", "消費"],
    "幸运抽奖 45 积分": ["Lucky Draw 45 Points", "ラッキー抽選 45ポイント"],
    "花 45 积分兑换 1 次幸运抽奖，9.5 折及以下中奖概率大幅提高": ["Spend 45 points for one Lucky Draw with a much higher chance of 5%+ discount", "45ポイントでラッキー抽選1回。5%以上割引の確率が大幅アップ"],
    "→ 想要免单？用幸运模式！": ["→ Want it free? Use Lucky Mode!", "→ 無料を狙うならラッキーモード！"],
    "积分抵消 10=1元": ["Points Offset 10 = ¥1", "ポイント相殺 10＝1元"],
    "抽到 10 折及以上需补差额时，用积分抵消，10 积分抵 1 元": ["Offset the difference for 10x+ draws with points: 10 points = ¥1", "10割以上の差額をポイントで相殺：10ポイント＝1元"],
    "→ 积分够多，一分不补": ["→ Enough points, no extra cash", "→ ポイント十分なら追加支払いなし"],
    "会员体系": ["Membership System", "会員制度"],
    "五阶成长体系": ["Five-Tier Growth System", "5段階成長制度"],
    "凭证申请越多，等级越高，权益越丰富": ["More voucher applications bring higher levels and richer benefits", "証憑申請が多いほどランクアップし、特典も充実"],
    "一阶": ["Tier 1", "一階"],
    "初始会员": ["Starter Member", "初期会員"],
    "1级": ["Level 1", "レベル1"],
    "IT会员": ["IT Member", "IT会員"],
    "2级": ["Level 2", "レベル2"],
    "进阶会员": ["Advanced Member", "上級会員"],
    "3级": ["Level 3", "レベル3"],
    "资深会员": ["Senior Member", "シニア会員"],
    "4级": ["Level 4", "レベル4"],
    "荣誉会员": ["Honorary Member", "名誉会員"],
    "使用流程": ["How It Works", "利用の流れ"],
    "四步轻松参与": ["Four Easy Steps", "4ステップで簡単参加"],
    "简单几步即可完成凭证提交与抽奖": ["Complete voucher submission and draws in a few simple steps", "いくつかの簡単な手順で証憑提出と抽選を完了"],
    "选择支付方式": ["Choose Payment Mode", "支払い方法を選択"],
    "工会代付或用户先付，自由选择": ["Union pays first or user pays first, your choice", "組合立替またはユーザー先払いを自由に選択"],
    "提交凭证": ["Submit Voucher", "証憑を提出"],
    "上传店铺照片、订单截图、定位、签名": ["Upload shop photos, order screenshots, location and signature", "店舗写真・注文スクショ・位置情報・署名をアップロード"],
    "等待审核": ["Wait for Review", "審査待ち"],
    "管理员人工审核凭证信息": ["Admin manually reviews voucher details", "管理者が証憑情報を人による審査"],
    "抽奖领奖": ["Draw & Claim", "抽選・受取り"],
    "刮刮乐抽奖，赢取折扣优惠": ["Scratch-card draw to win discounts", "スクラッチ抽選で割引を獲得"],
    "关于玉国金融【全球通】": ["About Yuguo Finance [Global]", "玉国金融【グローバル】について"],
    "平台简介": ["Platform Overview", "プラットフォーム概要"],
    "玉国金融【全球通】是一个": ["Yuguo Finance [Global] is a", "玉国金融【グローバル】は"],
    "JIT 金融活动": ["JIT finance activity", "JIT金融イベント"],
    "工会凭证优惠管理平台，为工会会员提供消费凭证提交、人工审核、抽奖领奖、灵活支付的一站式服务。": ["union voucher and discount management platform offering one-stop voucher submission, manual review, draws and flexible payment.", "組合証憑優待管理プラットフォームで、証憑提出・人による審査・抽選・柔軟な支払いをワンストップで提供。"],
    "平台无需安装任何客户端，手机浏览器打开即可使用全部功能，随时随地参与活动、查看订单、联系客服。": ["No app needed. Open it in a mobile browser to use all features, join activities, check orders and contact support anytime.", "アプリ不要。スマホブラウザで開くだけで全機能を利用し、いつでも参加・注文確認・サポート連絡が可能。"],
    "会员可在任意地点登录平台，拍照上传消费凭证，经管理员审核后参与刮刮乐抽奖，赢取免单至 7 折优惠。抽到 10 折及以上需补差额时，还可用积分抵消（10 积分 = 1 元），或花 45 积分兑换幸运抽奖提升中奖概率，让日常消费转化为实实在在的福利。": ["Members can sign in anywhere, upload purchase vouchers, join scratch-card draws after review and win free or up to 30% off. For 10x+ draws, points can offset the difference (10 points = ¥1), or spend 45 points on a Lucky Draw to boost your chances. Turn everyday spending into real benefits.", "会員はどこからでもログインし、購入証憑を撮影・アップロード。審査後にスクラッチ抽選へ参加し、無料〜最大30%OFFを獲得。10割以上の差額はポイント相殺（10ポイント＝1元）や45ポイントのラッキー抽選で確率アップも可能。日々の消費を確かな特典に。"],
    "快速解答": ["Quick Answers", "よくある質問"],
    "关于凭证提交、抽奖规则、积分使用等常见问题": ["Common questions about vouchers, draw rules and points", "証憑提出・抽選ルール・ポイント利用に関するよくある質問"],
    "如何提交凭证？": ["How do I submit a voucher?", "証憑はどう提出しますか？"],
    "进入工作台，拍照上传店铺照片或订单截图，系统自动获取 GPS 定位，手写签名后提交审核。": ["Open the workspace, upload shop photos or order screenshots, capture GPS location, sign by hand and submit.", "ワークスペースへ入り、店舗写真や注文スクショを撮影・アップロード。GPS位置を取得し、手書き署名して提出。"],
    "审核需要多久？": ["How long does review take?", "審査にはどのくらいかかりますか？"],
    "管理员人工审核，通常 1-12 小时内完成。审核结果会通过平台消息实时通知。": ["An admin reviews manually, usually within 1-12 hours. Results are sent via platform notifications.", "管理者が人による審査を行い、通常1〜12時間以内に完了。結果はプラットフォーム通知でお知らせします。"],
    "抽奖规则是什么？": ["What are the draw rules?", "抽選ルールは？"],
    "审核通过自动获得抽奖资格，刮开涂层随机出结果：免单/7折/8折/9折/9.5折/10折/11折/12折/13折/14折。": ["Approved vouchers automatically qualify. Scratch to reveal a random outcome: free / 30% / 20% / 10% / 5% / 0% / +10% / +20% / +30% / +40%.", "承認されると自動的に抽選資格を獲得。削ってランダム結果を確認：無料/7割/8割/9割/9.5割/10割/11割/12割/13割/14割。"],
    "积分怎么用？": ["How do points work?", "ポイントはどう使いますか？"],
    "10 积分 = 1 元，抽到需补差额时自动抵扣；花 45 积分可兑换幸运抽奖，提高高折扣中奖概率。": ["10 points = ¥1, automatically offset when you need to pay the difference. Spend 45 points for a Lucky Draw to boost high-discount chances.", "10ポイント＝1元、差額支払い時に自動相殺。45ポイントでラッキー抽選に交換し高割引の確率アップ。"],
    "需要安装 App 吗？": ["Do I need to install an app?", "アプリのインストールは必要ですか？"],
    "不需要！手机浏览器打开网站即可使用全部功能，支持 iOS Safari、Chrome、微信内置浏览器等。": ["No! Open the website in a mobile browser to use all features. Supports iOS Safari, Chrome, WeChat browser and more.", "不要です！スマホブラウザでサイトを開くだけで全機能を利用可能。iOS Safari・Chrome・WeChatブラウザ対応。"],
    "我的数据安全吗？": ["Is my data secure?", "データは安全ですか？"],
    "平台采用 HTTPS 加密传输，凭证图片加密存储，严格保护用户隐私。最多每季度清除历史图片。": ["The platform uses HTTPS encryption and stores voucher images securely. Historical images are cleared at most quarterly.", "HTTPS暗号化通信を採用し、証憑画像も安全に保存。ユーザーのプライバシーを厳格に保護。過去画像は最大四半期ごとに削除。"],
    "抽到不好的折扣怎么办？": ["What if I draw a bad discount?", "不利な割引を引いたら？"],
    "可用积分抵消差额！10 积分抵 1 元。积分不够？多添加凭证、连续签到赚积分。": ["Use points to offset the difference! 10 points = ¥1. Need more? Add vouchers and keep check-in streaks.", "ポイントで差額を相殺！10ポイント＝1元。不足なら証憑追加や連続チェックインで獲得。"],
    "会员等级有什么用？": ["What are member levels for?", "会員ランクのメリットは？"],
    "凭证申请越多等级越高，高等级会员享有优先审核和专属客服通道，等级在个人主页可见。": ["More voucher applications raise your level. Higher levels get priority review and dedicated support, shown on your profile.", "証憑申請が多いほどランクアップ。上位会員は優先審査と専用サポートを利用でき、プロフィールに表示。"],
    "随时随地 · 手机即可参与": ["Anytime, Anywhere · Join from Your Phone", "いつでもどこでも · スマホで参加"],
    "快速导航": ["Quick Links", "クイックナビ"],
    "服务保障": ["Service Guarantee", "サービス保証"],
    "人工审核 · 真实有效": ["Manual Review · Authentic", "人による審査 · 真正性"],
    "积分系统 · 多赚多用": ["Points · Earn & Spend", "ポイント制度 · 貯めて使える"],
    "在线客服 · 实时响应": ["Online Support · Real-time", "オンラインサポート · 即時対応"],
    "联系方式": ["Contact", "お問い合わせ"],
    "工作台内置客服系统": ["Built-in support chat in the workspace", "ワークスペース内蔵サポートチャット"],
    "支持手机端浏览器访问": ["Accessible from mobile browsers", "スマホブラウザからアクセス可能"],
    "响应式适配": ["Responsive Design", "レスポンシブ対応"],
    "© 2026 玉国": ["© 2026 Yuguo", "© 2026 玉国"],
    "当前为匿名会话，所有访客共用「匿名」身份与管理员沟通": ["Anonymous session: all visitors share the \"Anonymous\" identity when contacting the admin", "匿名セッション中：全訪問者が「匿名」として管理者と連絡します"],
    "点击进入": ["Click to enter", "クリックして入る"]
  });

  // ===== 积分历史原因 / 空状态（补齐英/日/波/丹） =====
  Object.assign(D, {
    "暂无积分记录": ["No points records yet", "ポイント記録はまだありません"],
    "添加一个凭证即可获得": ["Submit a voucher to earn", "証憑を1件追加すると"],
    "完成每日「添加凭证」任务": ["Complete daily \"Add Voucher\" task", "デイリータスク「証憑追加」を完了"],
    "完成每日「完成3次抽奖」任务": ["Complete daily \"3 draws\" task", "デイリータスク「3回抽選」を完了"],
    "完成「消费达人」任务（月消费≥¥5000）": ["Complete \"Spending Pro\" task (monthly ≥¥5000)", "「消費達人」タスクを完了（月間5,000元以上）"],
    "添加线上购物凭证": ["Add Online Shopping Voucher", "オンライン購入証憑を追加"],
    "添加电器补贴凭证": ["Add Appliance Subsidy Voucher", "家電補助証憑を追加"],
    "凭证审核通过": ["Voucher Approved", "証憑審査通過"],
    "凭证审核通过·抽奖奖励": ["Voucher Approved · Draw Reward", "証憑審査通過・抽選報酬"],
    "兑换幸运抽奖1次": ["Redeem 1 Lucky Draw", "ラッキー抽選1回に交換"],
    "邀请好友奖励": ["Invite Friend Reward", "友達招待報酬"],
    "管理员调整积分": ["Admin Points Adjustment", "管理者ポイント調整"],
    "管理员清零积分": ["Admin Reset Points", "管理者ポイントリセット"],
    "负积分自动归零": ["Negative Points Reset to Zero", "マイナスポイントを0に調整"],
    "积分变动": ["Points Change", "ポイント変動"],
    "免费抽奖": ["Free Draw", "無料抽選"],
    "当前为匿名访客会话：本机拥有独立对话地址，其他访客无法查看您的聊天记录": ["Anonymous guest session: this device has a private chat address, and other visitors cannot view your messages", "匿名ゲストセッション：この端末専用のチャットアドレスで、他の訪問者は会話を閲覧できません"],
    "暂无消息，发一句试试吧，管理员会尽快回复": ["No messages yet. Send one and the admin will reply soon.", "まだメッセージはありません。送信すると管理者がすぐに返信します"],
    "加载失败，请稍后重试": ["Failed to load. Please try again later.", "読み込みに失敗しました。しばらくしてから再試行してください"],
    "发送失败，请重试": ["Failed to send. Please try again.", "送信に失敗しました。再試行してください"],
    "图片发送失败，请重试": ["Failed to send image. Please try again.", "画像の送信に失敗しました。再試行してください"],
    "访客": ["Visitor", "ゲスト"]
  });

  // ===== 公共页面与提示文案补充（English / 日本語） =====
  Object.assign(D, {
    "玉国金融【全球通】 — 工会凭证优惠管理平台": ["Yuguo Finance [Global] — Union Voucher & Discount Management Platform","玉国金融【グローバル】 — 組合証憑優待管理プラットフォーム"],
    "可选备注信息": ["Optional remarks","任意の備考情報"],
    "如：京东自营 / 苏宁电器 / 国美 / 华为旗舰店...": ["e.g. JD Self-Operated / Suning / Gome / Huawei Flagship Store...","例：JD自営 / 蘇寧電器 / 国美 / HUAWEI旗艦店..."],
    "如：Apple / 华为 / 小米 / 美的 / 海尔 / 索尼...": ["e.g. Apple / Huawei / Xiaomi / Midea / Haier / Sony...","例：Apple / HUAWEI / Xiaomi / Midea / Haier / SONY..."],
    "如：4999.00元": ["e.g. 4999.00","例：4999.00元"],
    "型号 / 序列号 / 其他补充说明（选填）": ["Model / Serial No. / Other details (optional)","型番 / シリアル番号 / その他補足（任意）"],
    "请说明需要加急审核的原因（如：急需使用、活动时效截止...） 要求 10~500 字，便于管理员判断": ["Describe why urgent review is needed (e.g. need it urgently, event deadline...). 10–500 characters so the admin can assess.","緊急審査が必要な理由を入力してください（例：至急使用、キャンペーン期限間近...）。管理者が判断できるよう10〜500文字で記入。"],
    "背景音乐": ["Background Music","BGM"],
    "玉国社区 - 个人主页": ["Yuguo Community - Profile","玉国コミュニティ - マイページ"],
    "更换封面": ["Change Cover","カバーを変更"],
    "个人成就认证": ["Personal Achievements","個人実績認証"],
    "新密码（留空不修改）": ["New Password (leave blank to keep unchanged)","新しいパスワード（空欄なら変更なし）"],
    "暗金默认（免费）": ["Dark Gold (Default, Free)","ダークゴールド（デフォルト・無料）"],
    "深海蓝（免费）": ["Deep Sea Blue (Free)","ディープオーシャンブルー（無料）"],
    "森林绿（100积分解锁）": ["Forest Green (100 points to unlock)","フォレストグリーン（100ポイントで解除）"],
    "玫瑰金（200积分解锁）": ["Rose Gold (200 points to unlock)","ローズゴールド（200ポイントで解除）"],
    "日落橙（300积分解锁）": ["Sunset Orange (300 points to unlock)","サンセットオレンジ（300ポイントで解除）"],
    "星云紫（500积分解锁）": ["Nebula Purple (500 points to unlock)","ネビュラパープル（500ポイントで解除）"],
    "默认无框（免费）": ["Default No Frame (Free)","デフォルト（フレームなし・無料）"],
    "金框（150积分解锁）": ["Gold Frame (150 points to unlock)","ゴールドフレーム（150ポイントで解除）"],
    "钻石框（300积分解锁）": ["Diamond Frame (300 points to unlock)","ダイヤフレーム（300ポイントで解除）"],
    "红宝石框（500积分解锁）": ["Ruby Frame (500 points to unlock)","ルビーフレーム（500ポイントで解除）"],
    "彩虹框（800积分解锁）": ["Rainbow Frame (800 points to unlock)","レインボーフレーム（800ポイントで解除）"],
    "分享你的状态...": ["Share your status...","ステータスを共有..."],
    "输入地点名称，如：珠海市香洲区": ["Enter a location, e.g. Xiangzhou District, Zhuhai","地点名を入力（例：珠海市香洲区）"],
    "介绍一下自己...": ["Tell us about yourself...","自己紹介を入力..."],
    "所在城市": ["City","居住都市"],
    "404 - 页面未找到": ["404 - Page Not Found","404 - ページが見つかりません"],
    "JIT级别会员优惠券：7折、8折、9折、9.5折、10折、11折": ["JIT Member Coupon: 30% Off, 20% Off, 10% Off, 5% Off, No Discount, 10% Extra","JIT会員クーポン：7割、8割、9割、9.5割、10割、11割"],
    "⚠️ 未能关联凭证，折数已存本地": ["⚠️ Could not link voucher; discount saved locally","⚠️ 証憑を関連付けできませんでした。割引率はローカルに保存しました"],
    "⚠️ 老虎机加载失败，请刷新页面重试": ["⚠️ Failed to load slot machine. Please refresh the page and try again","⚠️ スロットの読み込みに失敗しました。ページを更新して再試行してください"],
    "⚡ 加急申请已提交！管理员将优先审核": ["⚡ Urgent request submitted! Admin will review it first","⚡ 緊急申請を送信しました！管理者が優先的に審査します"],
    "✅ 完成任务：添加凭证！+50经验 +15积分": ["✅ Task completed: Add Voucher! +50 EXP +15 points","✅ タスク完了：証憑追加！+50経験値 +15ポイント"],
    "上传图片中...": ["Uploading image...","画像をアップロード中..."],
    "内容不能超过500字": ["Content cannot exceed 500 characters","内容は500文字以内で入力してください"],
    "凭证信息缺失，无法提交": ["Voucher information is missing; cannot submit","証憑情報が不足しているため送信できません"],
    "凭证修改成功！": ["Voucher updated successfully!","証憑を修正しました！"],
    "凭证审核通过后才能使用积分抵消": ["Points offset is available only after voucher approval","証憑の審査承認後にのみポイント相殺を利用できます"],
    "凭证已发送": ["Voucher sent","証憑を送信しました"],
    "凭证提交成功！": ["Voucher submitted successfully!","証憑を送信しました！"],
    "加急理由不能超过 500 字": ["Urgent reason cannot exceed 500 characters","緊急理由は500文字以内で入力してください"],
    "加急理由至少 10 个字，请详细说明紧急原因": ["Urgent reason must be at least 10 characters. Please explain the urgency in detail","緊急理由は10文字以上で入力してください。緊急の理由を詳しく説明してください"],
    "发布成功！": ["Posted successfully!","投稿しました！"],
    "只能对未审核的凭证申请加急": ["Urgent review can only be requested for pending vouchers","緊急審査は未審査の証憑のみ申請できます"],
    "只能编辑未审核的凭证": ["Only pending vouchers can be edited","未審査の証憑のみ編集できます"],
    "回复内容不能超过500字": ["Reply cannot exceed 500 characters","返信内容は500文字以内で入力してください"],
    "回复成功": ["Reply sent","返信しました"],
    "图片上传中...": ["Uploading image...","画像をアップロード中..."],
    "图片上传功能不可用": ["Image upload is unavailable","画像アップロード機能は利用できません"],
    "图片上传失败": ["Image upload failed","画像のアップロードに失敗しました"],
    "图片不能超过20MB！": ["Images cannot exceed 20MB!","画像は20MBを超えられません！"],
    "复制失败，请手动复制": ["Copy failed. Please copy manually","コピーに失敗しました。手動でコピーしてください"],
    "头像文件不能超过1.5MB": ["Avatar file cannot exceed 1.5MB","アバターファイルは1.5MBを超えられません"],
    "头像更新成功": ["Avatar updated successfully","アバターを更新しました"],
    "定位失败，请手动输入地点": ["Location failed. Please enter the location manually","位置情報の取得に失敗しました。地点を手動で入力してください"],
    "定位成功": ["Location acquired","位置情報を取得しました"],
    "密码修改成功": ["Password changed successfully","パスワードを変更しました"],
    "封面文件不能超过3MB": ["Cover file cannot exceed 3MB","カバーファイルは3MBを超えられません"],
    "封面更新成功": ["Cover updated successfully","カバーを更新しました"],
    "已提交，等待管理员确认付款": ["Submitted. Waiting for admin to confirm payment","送信しました。管理者の支払い確認をお待ちください"],
    "已获取定位": ["Location acquired","位置情報を取得しました"],
    "已退出登录": ["Signed out","ログアウトしました"],
    "幸运抽奖启用失败": ["Failed to enable Lucky Draw","ラッキー抽選の有効化に失敗しました"],
    "当前为白名单模式，您的账户未在白名单中": ["Whitelist mode is enabled, and your account is not on the whitelist","現在ホワイトリストモードです。お客様のアカウントはホワイトリストに含まれていません"],
    "当前浏览器不支持定位": ["This browser does not support location","このブラウザは位置情報に対応していません"],
    "您已被加入加急黑名单，不可申请加急": ["You have been added to the urgent blacklist and cannot request urgent review","緊急ブラックリストに追加されたため、緊急審査を申請できません"],
    "您的设备不支持定位功能": ["Your device does not support location services","お使いの端末は位置情報機能に対応していません"],
    "您还没有凭证可指定": ["You have no vouchers to select","指定できる証憑がまだありません"],
    "提交失败: 接口缺失": ["Submission failed: API missing","送信に失敗しました: APIが見つかりません"],
    "数据库连接失败，请刷新页面": ["Database connection failed. Please refresh the page","データベース接続に失敗しました。ページを更新してください"],
    "无法加载凭证": ["Failed to load vouchers","証憑を読み込めません"],
    "未选中通知": ["No notification selected","通知が選択されていません"],
    "未选择凭证": ["No voucher selected","証憑が選択されていません"],
    "本笔已使用积分抵消": ["Points offset applied to this transaction","この取引はポイント相殺済みです"],
    "本笔无需抵消（抽奖结果是您赚钱）": ["No offset needed for this transaction (the draw result is in your favor)","この取引は相殺不要です（抽選結果はお客様の得）"],
    "本轮幸运抽奖模式已开启": ["Lucky Draw mode is enabled for this round","このラウンドはラッキー抽選モードが有効です"],
    "正在定位...": ["Locating...","位置情報を取得中..."],
    "电器补贴凭证提交成功！等待管理员审核补贴比例": ["Appliance subsidy voucher submitted! Waiting for admin to review the subsidy rate","家電補助証憑を送信しました！管理者が補助率を審査します"],
    "积分不足（10 积分 = 1 元），请先赚取积分": ["Insufficient points (10 points = ¥1). Please earn more points first","ポイント不足（10ポイント＝1元）。先にポイントを獲得してください"],
    "积分账户已冻结，无法参与抽奖": ["Points account is frozen; cannot join the draw","ポイントアカウントが凍結されているため、抽選に参加できません"],
    "线上购物凭证提交成功！": ["Online shopping voucher submitted successfully!","オンライン購入証憑を送信しました！"],
    "编写凭证功能开发中": ["Manual voucher creation is under development","証憑作成機能は開発中です"],
    "评论不能超过500字": ["Comment cannot exceed 500 characters","コメントは500文字以内で入力してください"],
    "评论内容不能为空": ["Comment cannot be empty","コメント内容は空にできません"],
    "评论成功": ["Comment posted","コメントしました"],
    "该凭证已申请过加急，请耐心等待管理员审核": ["Urgent review has already been requested for this voucher. Please wait for admin review","この証憑はすでに緊急申請済みです。管理者の審査をお待ちください"],
    "该账户已被列入黑名单，禁止登录": ["This account is blacklisted and cannot sign in","このアカウントはブラックリストに登録されており、ログインできません"],
    "该账户已被管理员列入黑名单，禁止登录": ["This account has been blacklisted by an admin and cannot sign in","このアカウントは管理者によってブラックリストに登録されており、ログインできません"],
    "请先登录": ["Please sign in first","先にログインしてください"],
    "请先进入访客农场": ["Please enter the visitor farm first","先にゲスト農場へ入ってください"],
    "请先选择要抽奖的凭证": ["Please select a voucher for the draw first","先に抽選する証憑を選択してください"],
    "请输入内容或添加图片/凭证": ["Enter content or add an image/voucher","内容を入力するか、画像/証憑を追加してください"],
    "请输入回复内容": ["Enter your reply","返信内容を入力してください"],
    "请输入新密码": ["Enter new password","新しいパスワードを入力してください"],
    "请选择要分享的凭证": ["Select a voucher to share","共有する証憑を選択してください"],
    "资料已保存": ["Profile saved","プロフィールを保存しました"],
    "转盘正在旋转中，请稍候...": ["The wheel is spinning. Please wait...","ルーレット回転中です。しばらくお待ちください..."],
    "连续3天添加凭证 +30 积分！": ["Add vouchers 3 days in a row: +30 points!","3日連続で証憑を追加：+30ポイント！"],
    "邀请链接已复制！": ["Invite link copied!","招待リンクをコピーしました！"],
    "🍀 已兑换幸运抽奖！9.5折及以下概率提高": ["🍀 Lucky Draw redeemed! Higher chance of 5%+ discount","🍀 ラッキー抽選に交換しました！5%以上割引の確率アップ"],
    "🎁 大额电器补贴为非抽奖模式，请等待管理员审核补贴比例~": ["🎁 Large appliance subsidy is non-draw mode. Please wait for admin to review the subsidy rate~","🎁 大型家電補助は抽選なしモードです。管理者が補助率を審査するまでお待ちください〜"],
    "🎨 主题装扮已切换": ["🎨 Theme switched","🎨 テーマを切り替えました"],
    "🏆 消费达人！月消费≥¥5000！+200经验 +100积分": ["🏆 Spending Pro! Monthly spending ≥¥5000! +200 EXP +100 points","🏆 消費達人！月間消費≥¥5000！+200経験値 +100ポイント"],
    "🔮 完成任务：完成3次抽奖！+100经验 +30积分": ["🔮 Task completed: Complete 3 draws! +100 EXP +30 points","🔮 タスク完了：3回抽選を完了！+100経験値 +30ポイント"],
    "🖼️ 头像框已切换": ["🖼️ Avatar frame switched","🖼️ アバターフレームを切り替えました"]
  });

  // ===== 动态文案补充（English / 日本語） =====
  Object.assign(D, {
    "大额电器补贴仅支持金额 ≥ 3000 元，当前：": ["Large appliance subsidy is only available for amounts ≥ ¥3000. Current: ","大型家電補助は金額 ≥ 3000元のみ対象です。現在："],
    "⏳ 凭证审核通过后即可使用积分抵消差额": ["⏳ Points can offset the difference once the voucher is approved","⏳ 証憑の審査通過後にポイントで差額を相殺できます"],
    "全部翻完！点击「揭晓折数」查看你的折扣": ["All flipped! Tap \"Reveal Discount\" to see your discount","すべてめくり終えました！「割引を発表」をタップして割引を確認"],
    "积分账户已冻结，暂不可赚取或消耗积分": ["Points account is frozen; you cannot earn or spend points right now","ポイントアカウントが凍結中です。現在はポイントの獲得・消費ができません"],
    "暂无凭证可分享，先去工作台上传凭证吧": ["No vouchers to share yet. Upload one in the Workspace first","共有できる証憑がありません。先にワークスペースで証憑をアップロードしましょう"],
    "今日还有 1 次免费抽奖机会 🎁": ["You still have 1 free draw today 🎁","本日はまだ無料抽選が1回残っています 🎁"],
    "今日免费已用，每次消耗 10 积分": ["Today's free draw is used; each draw costs 10 points","本日の無料分は使用済み。1回につき10ポイント消費"],
    "💰 现金返现奖池（不影响折扣）": ["💰 Cashback Pool (does not affect discount)","💰 現金キャッシュバックプール（割引には影響しません）"],
    "积分操作被拒绝（可能账户已冻结）": ["Points operation rejected (account may be frozen)","ポイント操作が拒否されました（アカウントが凍結されている可能性があります）"],
    "⚡ 已申请加急，管理员将优先处理": ["⚡ Urgent review requested; the admin will prioritize it","⚡ 緊急申請済み。管理者が優先的に対応します"],
    "暂无邀请记录，快去邀请好友吧！": ["No invitation records yet. Invite your friends now!","招待履歴はまだありません。友達を招待しましょう！"],
    "张抽奖券已过期！记得及时使用~": [" draw tickets expired! Remember to use them in time~","枚の抽選券が期限切れになりました！早めに使用しましょう〜"],
    "点击翻牌揭晓号码，匹配赢折扣！": ["Tap a card to reveal the number and match to win a discount!","カードをタップして番号をめくり、一致させて割引を獲得！"],
    "暂无中奖记录，去工作台抽奖吧~": ["No win records yet. Try your luck in the Workspace~","当選履歴はまだありません。ワークスペースで抽選しましょう〜"],
    "⚠️ Turso 记录：您有": ["⚠️ Turso record: you have ","⚠️ Turso記録：あなたには"],
    "⚠️ 您已被加入加急黑名单，": ["⚠️ You have been added to the urgent blacklist; ","⚠️ 緊急ブラックリストに追加されました。"],
    "稀有返现奖池（Lv3 解锁）": ["Rare Cashback Pool (Unlock at Lv3)","レア還元プール（Lv3で解除）"],
    "稀有返现奖池（Lv3解锁）": ["Rare Cashback Pool (Unlock at Lv3)","レア還元プール（Lv3で解除）"],
    "暂无中奖记录，快来抽奖吧~": ["No win records yet. Come and join the draw~","当選履歴はまだありません。ぜひ抽選に参加しましょう〜"],
    "暂无消息，给客服发一条吧！": ["No messages yet. Send one to support!","メッセージはまだありません。サポートに1通送りましょう！"],
    "还有牌没翻开，请全部翻完！": ["Some cards are still face down. Please flip them all!","まだめくっていないカードがあります。すべてめくってください！"],
    "✗ 未通过，请再试一次（": ["✗ Verification failed. Please try again (","✗ 認証に失敗しました。もう一度お試しください（"],
    "返现完成！折扣已锁定 ✨": ["Cashback completed! Discount locked ✨","キャッシュバック完了！割引が確定しました ✨"],
    "请填写店铺 / 平台名称": ["Please enter the shop / platform name","店舗 / プラットフォーム名を入力してください"],
    "请上传订单 / 付款截图": ["Please upload the order / payment screenshot","注文 / 支払いのスクリーンショットをアップロードしてください"],
    "凭证加载失败，请稍后重试": ["Failed to load voucher. Please try again later","証憑の読み込みに失敗しました。後でもう一度お試しください"],
    "好友注册成功，双方各得": ["Friend registered successfully; both of you get ","友達の登録が完了しました。双方にそれぞれ"],
    "分。添加凭证可赚积分~": [" points. Add vouchers to earn points~","ポイント。証憑を追加してポイントを貯めましょう〜"],
    "张超过20MB的图片！": [" images over 20MB!","枚の20MBを超える画像！"],
    "公司请客啦！恭喜恭喜！": ["The company's treating! Congratulations!","会社のおごりです！おめでとうございます！"],
    "⚠️ 抽奖出错，请重试": ["⚠️ Draw error. Please try again","⚠️ 抽選中にエラーが発生しました。再試行してください"],
    "提交线上购物凭证失败:": ["Failed to submit online shopping voucher:","オンライン購入証憑の提出に失敗しました:"],
    "提交电器补贴凭证失败:": ["Failed to submit appliance subsidy voucher:","家電補助証憑の提出に失敗しました:"],
    "，交易完成需管理员确认": [", and admin confirmation is required to complete the transaction","、取引完了には管理者の確認が必要です"],
    "暂无回复，快来抢沙发~": ["No replies yet. Be the first to reply~","返信はまだありません。一番乗りで返信しましょう〜"],
    "稀有返现奖池（已关闭）": ["Rare Cashback Pool (Closed)","レア還元プール（終了）"],
    "这个人很懒，还没写简介": ["This user is lazy and hasn't written a bio yet","このユーザーはまだ自己紹介を書いていません"],
    "快来分享第一条状态吧！": ["Be the first to share a status!","最初のステータスを投稿しましょう！"],
    "配一句话（可选）...": ["Add a caption (optional)...","ひとこと添える（任意）..."],
    "老板亏了！大赚一笔！": ["The boss is losing out! Big win!","社長が大損！大儲け！"],
    "刚好保本，下次再来！": ["Just broke even. Try again next time!","ちょうど損益ゼロ。また次回！"],
    "小赚一点，手气不错~": ["A small gain—nice luck~","ちょっと得、運がいいですね〜"],
    "超级福利！运气爆棚！": ["Super bonus! Incredible luck!","超お得！運が爆発！"],
    "积分审核通过后发放）": [" points will be issued after review)","ポイントは審査通過後に付与されます）"],
    "通知不存在或已被删除": ["Notification does not exist or has been deleted","通知が存在しないか、削除されています"],
    "😅 没有匹配的号码": ["😅 No matching numbers","😅 一致する番号がありません"],
    "🎉 恭喜获得积分！": ["🎉 Congrats on earning points!","🎉 ポイント獲得おめでとうございます！"],
    "暂无评论，快来抢沙发": ["No comments yet. Be the first to comment","コメントはまだありません。一番乗りでコメントしましょう"],
    "），不能重复抽奖！": [") and you cannot draw again!","）ため、重複して抽選できません！"],
    "🎉 升级了！达到": ["🎉 Level up! Reached ","🎉 レベルアップ！"],
    "🎊 完成！折扣：": ["🎊 Done! Discount: ","🎊 完了！割引："],
    "| 老虎机返现：¥": ["| Slot cashback: ¥","｜スロット還元：¥"],
    "请上传商品订单截图": ["Please upload the product order screenshot","商品注文のスクリーンショットをアップロードしてください"],
    "请上传商品实物照片": ["Please upload a photo of the actual product","商品の実物写真をアップロードしてください"],
    "消费金额格式不正确": ["Invalid spending amount format","利用金額の形式が正しくありません"],
    "您需向工会支付：¥": ["You need to pay the union: ¥","組合へのお支払い額：¥"],
    "发送者：管理员 ·": ["Sender: Admin ·","送信者：管理者 ·"],
    "积分动作接口不可用": ["Points action API is unavailable","ポイント操作APIが利用できません"],
    "未中奖，下次好运！": ["No win. Better luck next time!","未当選、次回の幸運を！"],
    "暂无成就，继续加油": ["No achievements yet. Keep going!","実績はまだありません。引き続き頑張りましょう"],
    "加载中奖墙中...": ["Loading winners wall...","当選者ウォールを読み込み中..."],
    "我的专属邀请链接": ["My Exclusive Invite Link","あなた専用の招待リンク"],
    "该订单已抽过奖（": ["This order has already been drawn (","この注文はすでに抽選済みです（"],
    "所有奖品概率提升": ["All prize odds increased","全賞品の当選確率アップ"],
    "老虎机不会跳出来": ["Slot machine won't pop up","スロットがポップアップしない"],
    "🎯 开奖结果：": ["🎯 Draw result: ","🎯 抽選結果："],
    "⚠️ 开奖失败：": ["⚠️ Draw failed: ","⚠️ 抽選に失敗しました："],
    "经验 +10积分": ["EXP +10 points","経験値 +10ポイント"],
    "张抽奖券已过期！": [" draw tickets expired!","枚の抽選券が期限切れになりました！"],
    "用户拒绝定位请求": ["User denied the location request","ユーザーが位置情報のリクエストを拒否しました"],
    "（工会额外给您）": ["(extra from the union for you)","（組合からの追加支給）"],
    "选择要发送的凭证": ["Select a voucher to send","送信する証憑を選択"],
    "内不可申请加急。": [" from now, urgent review is unavailable.","以内は緊急審査を申請できません。"],
    "🎉 恭喜！匹配": ["🎉 Congrats! Matched ","🎉 おめでとう！"],
    "😅 运气不佳~": ["😅 Better luck next time~","😅 運が悪かったですね〜"],
    "还没有人发布动态": ["No one has posted yet","まだ誰も投稿していません"],
    "加载凭证中...": ["Loading vouchers...","証憑を読み込み中..."],
    ") + ' 中了": [") + ' won ",") + ' 当選 "],
    "🎉 成功购买了": ["🎉 Successfully purchased ","🎉 購入成功："],
    "积分账户已冻结": ["Points account is frozen","ポイントアカウントが凍結されています"],
    "邀请好友得积分": ["Invite friends to earn points","友達を招待してポイントを獲得"],
    "积分不足！需要": ["Insufficient points! Need ","ポイント不足！必要："],
    "加载订单失败:": ["Failed to load orders:","注文の読み込みに失敗しました:"],
    "每日1张抽奖券": ["1 draw ticket per day","毎日1枚の抽選券"],
    "每日2张抽奖券": ["2 draw tickets per day","毎日2枚の抽選券"],
    "抽奖券上限+1": ["Draw ticket limit +1","抽選券の上限 +1"],
    "抽完没保存折数": ["Discount rate not saved after draw","抽選後に割引率が保存されていません"],
    "添加第1张凭证": ["Add your 1st voucher","1枚目の証憑を追加"],
    "累计10张凭证": ["Collect 10 vouchers","累計10枚の証憑"],
    "🔥 连续打卡": ["🔥 Check-in streak","🔥 連続チェックイン"],
    "积分，当前只有": [" points, currently only ","ポイント、現在は"],
    "🖼️ 已解锁": ["🖼️ Unlocked","🖼️ 解除しました"],
    "🎁 连续打卡": ["🎁 Check-in streak","🎁 連続チェックイン"],
    "位置信息不可用": ["Location unavailable","位置情報が利用できません"],
    "请输入余额金额": ["Please enter the balance amount","残高金額を入力してください"],
    "保存修改失败:": ["Failed to save changes:","変更の保存に失敗しました:"],
    "请上传商品截图": ["Please upload a product screenshot","商品のスクリーンショットをアップロードしてください"],
    "请上传购物截图": ["Please upload a shopping screenshot","購入のスクリーンショットをアップロードしてください"],
    "请填写品牌名称": ["Please enter the brand name","ブランド名を入力してください"],
    "工会已代付：¥": ["Paid by the union: ¥","組合が立替済み：¥"],
    "（需额外支付）": ["(extra payment required)","（追加のお支払いが必要）"],
    "✅ 已抵消 ¥": ["✅ Offset ¥","✅ 相殺済み ¥"],
    "加载凭证失败:": ["Failed to load vouchers:","証憑の読み込みに失敗しました:"],
    "加急申请失败:": ["Failed to submit urgent request:","緊急申請の送信に失敗しました:"],
    "积分不足，需要": ["Insufficient points, need ","ポイント不足、必要："],
    "≈9.5折补贴": ["≈5% Off Subsidy","≈9.5割補助"],
    "≈9.8折补贴": ["≈2% Off Subsidy","≈9.8割補助"],
    "，无法发布动态": [", unable to publish post","、投稿できません"],
    "密码修改失败:": ["Failed to change password:","パスワードの変更に失敗しました:"],
    "加载中奖墙失败": ["Failed to load winners wall","当選者ウォールの読み込みに失敗しました"],
    "分/个（库存:": [" pts each (stock: ","pt/個（在庫:"],
    "移动过于平稳": ["Movement too smooth","動きが滑らかすぎます"],
    "✓ 验证通过": ["✓ Verification passed","✓ 認証成功"],
    "旋转中...": ["Spinning...","回転中..."],
    "开奖中...": ["Drawing...","抽選中..."],
    "【聊天专用】": ["[Chat only]","【チャット専用】"],
    "暂无订单数据": ["No order data yet","注文データはまだありません"],
    "⚡已申请加急": ["⚡ Urgent requested","⚡緊急申請済み"],
    "暂无历史单据": ["No past orders yet","過去の伝票はまだありません"],
    "您已经申请了": ["You have applied for ","あなたはすでに"],
    "个凭证优惠！": [" voucher discount(s)!","件の証憑優待を申請済みです！"],
    "解锁稀有奖池": ["Unlock Rare Pool","レアプールを解除"],
    "审核优先通道": ["Priority Review Channel","審査優先チャネル"],
    "🔒 未解锁": ["🔒 Locked","🔒 未解除"],
    "🎪 未中奖": ["🎪 No Win","🎪 未当選"],
    "🌧️ 未中": ["🌧️ No Win","🌧️ 未当選"],
    "完成5次抽奖": ["Complete 5 draws","5回の抽選を完了"],
    "连续打卡7天": ["7-day check-in streak","7日連続チェックイン"],
    "🎨 已解锁": ["🎨 Unlocked","🎨 解除しました"],
    "红宝石头像框": ["Ruby Avatar Frame","ルビーアバターフレーム"],
    "获取中...": ["Fetching...","取得中..."],
    "定位请求超时": ["Location request timed out","位置情報の要求がタイムアウトしました"],
    "保存中...": ["Saving...","保存中..."],
    "⚡VIP优先": ["⚡VIP Priority","⚡VIP優先"],
    "您先支付：¥": ["You pay first: ¥","先にお支払い：¥"],
    "抵消中...": ["Offsetting...","相殺中..."],
    "积分抵消 ¥": ["Points Offset ¥","ポイント相殺 ¥"],
    "凭证详情 #": ["Voucher Details #","証憑詳細 #"],
    "100元返现": ["¥100 Cashback","100元キャッシュバック"],
    "个号码，获得": [" numbers, win ","個の番号が一致、獲得："],
    "现金返现奖池": ["Cashback Pool","現金キャッシュバックプール"],
    "稀有池未解锁": ["Rare Pool Locked","レアプール未解除"],
    "基础奖池 1": ["Basic Pool 1","ベーシックプール 1"],
    "基础奖池 2": ["Basic Pool 2","ベーシックプール 2"],
    "📅 加入于": ["📅 Joined: ","📅 登録日："],
    "其他人的动态": ["Other Users' Posts","他のユーザーの投稿"],
    "发布中...": ["Posting...","投稿中..."],
    "🧾 已选：": ["🧾 Selected: ","🧾 選択済み："],
    "还未开垦农田": ["No farmland cultivated yet","まだ農地を開拓していません"],
    ">🛒 购买": [">🛒 Buy",">🛒 購入"],
    "加载失败:": ["Load failed:","読み込みに失敗しました:"],
    "未拖到终点": ["Not dragged to the end","終点までドラッグされていません"],
    "已邀请好友": ["Friends Invited","招待した友達"],
    "请稍后重试": ["Please try again later","後でもう一度お試しください"],
    "次数已用完": ["No attempts left","回数を使い切りました"],
    "\">去支付": ["\">Pay Now","\">支払いへ"],
    "双倍积分日": ["Double Points Day","ポイント2倍デー"],
    "无凭证ID": ["No voucher ID","証憑IDがありません"],
    "真实姓名:": ["Real Name:","本名:"],
    "达到Lv3": ["Reach Lv3","Lv3に到達"],
    "达到Lv5": ["Reach Lv5","Lv5に到達"],
    "解锁失败：": ["Unlock failed: ","解除に失敗しました："],
    "深海蓝主题": ["Deep Sea Blue Theme","ディープオーシャンブルーテーマ"],
    "森林绿主题": ["Forest Green Theme","フォレストグリーンテーマ"],
    "玫瑰金主题": ["Rose Gold Theme","ローズゴールドテーマ"],
    "日落橙主题": ["Sunset Orange Theme","サンセットオレンジテーマ"],
    "星云紫主题": ["Nebula Purple Theme","ネビュラパープルテーマ"],
    "金框头像框": ["Gold Avatar Frame","ゴールドアバターフレーム"],
    "钻石头像框": ["Diamond Avatar Frame","ダイヤアバターフレーム"],
    "彩虹头像框": ["Rainbow Avatar Frame","レインボーアバターフレーム"],
    "⚠️ 您有": ["⚠️ You have ","⚠️ あなたの"],
    "定位失败:": ["Location failed:","位置情報の取得に失敗しました:"],
    "获得奖励：": ["Reward: ","獲得報酬："],
    "您需补差额": ["You need to pay the difference","差額のお支払いが必要です"],
    "抵消失败:": ["Offset failed:","相殺に失敗しました:"],
    "兑换失败:": ["Redeem failed:","交換に失敗しました:"],
    "用户先支付": ["User pays first","ユーザーが先に支払い"],
    "工会先支付": ["Union pays first","組合が先に支払い"],
    "拒绝原因：": ["Rejection reason: ","却下理由："],
    "回复失败:": ["Reply failed:","返信に失敗しました:"],
    "封禁理由：": ["Ban reason: ","利用禁止理由："],
    "已申请加急": ["Urgent Review Requested","緊急申請済み"],
    "返现 5%": ["5% Cashback","5%キャッシュバック"],
    "返现 2%": ["2% Cashback","2%キャッシュバック"],
    "封顶20元": ["Max ¥20","上限20元"],
    "20元返现": ["¥20 Cashback","20元キャッシュバック"],
    "50元返现": ["¥50 Cashback","50元キャッシュバック"],
    "好运连连！": ["Lucky Streak!","幸運続き！"],
    "小有收获！": ["A small win!","ちょっとした収穫！"],
    "公司请客！": ["Company's treat!","会社のおごり！"],
    "老板大气！": ["The boss is generous!","社長太っ腹！"],
    "超级福利！": ["Super bonus!","超お得！"],
    "🎯 匹配": ["🎯 Match","🎯 一致"],
    "你已被禁言": ["You have been muted","ミュートされています"],
    "发布失败:": ["Post failed:","投稿に失敗しました:"],
    "评论失败:": ["Comment failed:","コメントに失敗しました:"],
    "购买失败:": ["Purchase failed:","購入に失敗しました:"],
    "操作过快": ["Too many actions. Please slow down","操作が速すぎます"],
    "电器凭证": ["Appliance Voucher","家電証憑"],
    "普通凭证": ["Regular Voucher","通常証憑"],
    "线上购物": ["Online Shopping","オンラインショッピング"],
    "消费新人": ["New Spender","消費ビギナー"],
    "基础奖池": ["Basic Pool","ベーシックプール"],
    "经验值:": ["EXP:","経験値:"],
    "初次凭证": ["First Voucher","初回証憑"],
    "凭证达人": ["Voucher Expert","証憑マスター"],
    "抽奖新手": ["Draw Rookie","抽選ビギナー"],
    "金牌用户": ["Gold Member","ゴールドユーザー"],
    "！（消耗": ["! (uses ","！（消費 "],
    "天！获得": [" days! You get ","日！獲得："],
    "保存修改": ["Save Changes","変更を保存"],
    "原价：¥": ["Original price: ¥","元値：¥"],
    "工会返还": ["Union Rebate","組合還元"],
    "成功使用": ["Successfully used ","正常に使用："],
    "聊天消息": ["Chat Messages","チャットメッセージ"],
    "订单照片": ["Order Photo","注文写真"],
    "· 金额": ["· Amount","· 金額"],
    "9.5折": ["5% Off","9.5割"],
    "下次好运": ["Better Luck Next Time","次回の幸運を"],
    "小额惊喜": ["Small Surprise","小額サプライズ"],
    "大额免单": ["Big Free Order","高額無料特典"],
    "个号码！": [" numbers!","個の番号！"],
    "稀有奖池": ["Rare Pool","レアプール"],
    "未知店铺": ["Unknown Shop","不明な店舗"],
    "（原因：": ["(reason: ","（理由："],
    "最多上传": ["Up to ","最大"],
    "我的位置": ["My Location","現在地"],
    "展开 ▾": ["Expand ▾","展開 ▾"],
    "货架空空": ["Shelf is empty","棚は空です"],
    "关 闭": ["Close","閉じる"],
    "已跳过": ["Skipped ","スキップ："],
    "返现!": ["Cashback!","キャッシュバック!"],
    "头像框": ["Avatar Frame","アバターフレーム"],
    "已定位": ["Location Set","位置情報取得済み"],
    "经度:": ["Longitude:","経度:"],
    "纬度:": ["Latitude:","緯度:"],
    "折扣：": ["Discount: ","割引："],
    "店铺：": ["Shop: ","店舗："],
    "金额：": ["Amount: ","金額："],
    "未抽奖": ["Not Drawn","未抽選"],
    "条回复": [" replies","件の返信"],
    "无返现": ["No Cashback","キャッシュバックなし"],
    "恭喜！": ["Congrats!","おめでとう！"],
    "保本！": ["Broke Even!","損益ゼロ！"],
    "小赚！": ["Small Gain!","ちょっと得！"],
    "未开放": ["Not Open","未開放"],
    "未中奖": ["No Win","未当選"],
    "分钟前": [" min ago","分前"],
    "小时前": [" hr ago","時間前"],
    "已过期": ["Expired","期限切れ"],
    "张图片": [" images","枚の画像"],
    "已添加": ["Added","追加済み"],
    "胡萝卜": ["Carrot","ニンジン"],
    "向日葵": ["Sunflower","ヒマワリ"],
    "生长中": ["Growing","成長中"],
    "已成熟": ["Mature","成熟"],
    "！花费": ["! Cost ","！消費 "],
    "返现": ["Cashback","キャッシュバック"],
    "匿名": ["Anonymous","匿名"],
    "主题": ["Theme","テーマ"],
    "电汇": ["Wire Transfer","銀行振込"],
    "现金": ["Cash","現金"],
    "签名": ["Signature","署名"],
    "全体": ["All","全体"],
    "定向": ["Targeted","指定"],
    "未知": ["Unknown","不明"],
    "0折": ["Free","0割"],
    "匹配": ["Match","一致"],
    "天前": [" days ago","日前"],
    "小麦": ["Wheat","小麦"],
    "玉米": ["Corn","トウモロコシ"],
    "草莓": ["Strawberry","イチゴ"],
    "番茄": ["Tomato","トマト"],
    "空地": ["Empty Plot","空区画"],
    "枯死": ["Withered","枯死"],
    "第": ["Page ","第"],
    "页": ["Page","ページ"],
    "我": ["Me","自分"],
    "空": ["Empty","空"]
  });

  // ===== 注册提示与地区提示文案 =====
  Object.assign(D, {
    "⚠️ 非内部人员请勿参与注册": ["⚠️ Registration is for internal personnel only","⚠️ 社内関係者以外の登録はご遠慮ください"],
    "非内部人员请勿参与注册": ["Registration is for internal personnel only","社内関係者以外の登録はご遠慮ください"],
    "注册申请": ["Registration Request","登録申請"],
    "注册必须验证邮箱，验证通过后提交人工审核": ["Email verification is required for registration. Submit for manual admin review after verification.","登録にはメール認証が必須です。認証後に管理者の審査へ提出されます。"],
    "发送邮箱验证码": ["Send Email Code","メール認証コードを送信"],
    "验证邮箱并提交申请": ["Verify Email & Submit","メール認証して申請を送信"],
    "验证邮箱后提交注册申请，需等待管理员审核通过方可登录": ["Verify your email, then submit the registration request. Login is available after admin approval.","メール認証後に登録申請を送信してください。管理者の承認後にログインできます。"],
    "无需邮箱验证，提交后等待管理员人工审核": ["No email verification needed. Submit and wait for manual admin review.","メール認証は不要です。送信後、管理者による手動審査をお待ちください。"],
    "无需邮箱验证，填写信息提交注册申请，等待管理员人工审核": ["No email verification needed. Fill in the form to submit your request and wait for manual admin review.","メール認証は不要です。情報を入力して登録申請を送信し、管理者による手動審査をお待ちください。"],
    "邮箱（用于联系与找回密码）": ["Email (for contact & password recovery)","メール（連絡・パスワード再設定用）"],
    "使用邮箱注册，提交后需管理员审核": ["Sign up with email; admin approval is required after submission","メールで登録してください。送信後、管理者の承認が必要です"],
    "邮箱验证通过，注册申请已提交，请等待管理员审核通过后登录": ["Email verified. Your registration has been submitted. Please wait for admin approval before signing in.","メール認証が完了しました。登録申請を送信しました。管理者の承認後にログインできます。"],
    "邮箱验证通过，请等待管理员审核通过后登录": ["Email verified. Please wait for admin approval before signing in.","メール認証が完了しました。管理者の承認後にログインできます。"],
    "注册申请已提交，请等待管理员审核通过后登录": ["Your registration has been submitted. Please wait for admin approval before signing in.","登録申請を送信しました。管理者の承認後にログインできます。"],
    "邮箱验证通过！注册申请已提交，请等待管理员审核通过后登录。": ["Email verified! Your registration has been submitted. Please wait for admin approval before signing in.","メール認証が完了しました！登録申請を送信しました。管理者の承認後にログインできます。"],
    "我们不向中国大陆提供服务": ["We Do Not Provide Services to Mainland China","中国本土（大陸）へのサービスは提供していません"],
    "根据服务规则，我们目前暂不向中国大陆地区提供本平台服务。": ["Under our service rules, we currently do not provide this platform's services to Mainland China.","サービス規約により、現在、中国本土（大陸）地域には本プラットフォームのサービスを提供していません。"],
    "如您仍要继续登录，请点击下方「仍要登录」。": ["If you still wish to sign in, click “Still Sign In” below.","それでもログインを続ける場合は、下の「ログインを続ける」をクリックしてください。"],
    "仍要登录": ["Still Sign In","ログインを続ける"]
  });

  // ===== Polski（波兰语）=====
  var PL = {
    "⚠️ 非内部人员请勿参与注册": "⚠️ Rejestracja tylko dla personelu wewnętrznego",
    "非内部人员请勿参与注册": "Rejestracja tylko dla personelu wewnętrznego",
    "注册申请": "Zgłoszenie rejestracji",
    "注册必须验证邮箱，验证通过后提交人工审核": "Rejestracja wymaga weryfikacji e-mail. Po weryfikacji prześlij zgłoszenie do ręcznej weryfikacji administratora.",
    "发送邮箱验证码": "Wyślij kod e-mail",
    "验证邮箱并提交申请": "Zweryfikuj e-mail i wyślij",
    "验证邮箱后提交注册申请，需等待管理员审核通过方可登录": "Zweryfikuj e-mail i wyślij zgłoszenie rejestracji. Logowanie możliwe po zatwierdzeniu przez administratora.",
    "无需邮箱验证，提交后等待管理员人工审核": "Bez weryfikacji e-mail. Wyślij zgłoszenie i poczekaj na ręczną weryfikację administratora.",
    "无需邮箱验证，填写信息提交注册申请，等待管理员人工审核": "Bez weryfikacji e-mail. Wypełnij formularz, wyślij zgłoszenie i poczekaj na ręczną weryfikację administratora.",
    "邮箱（用于联系与找回密码）": "E-mail (kontakt i odzyskiwanie hasła)",
    "使用邮箱注册，提交后需管理员审核": "Rejestracja e-mailem – po przesłaniu wymagana jest zgoda administratora",
    "邮箱验证通过，注册申请已提交，请等待管理员审核通过后登录": "E-mail zweryfikowany. Rejestracja została przesłana. Poczekaj na zatwierdzenie przez administratora, zanim się zalogujesz.",
    "邮箱验证通过，请等待管理员审核通过后登录": "E-mail zweryfikowany. Poczekaj na zatwierdzenie przez administratora przed zalogowaniem.",
    "注册申请已提交，请等待管理员审核通过后登录": "Rejestracja została przesłana. Poczekaj na zatwierdzenie przez administratora przed zalogowaniem.",
    "邮箱验证通过！注册申请已提交，请等待管理员审核通过后登录。": "E-mail zweryfikowany! Rejestracja została przesłana. Poczekaj na zatwierdzenie przez administratora przed zalogowaniem.",
    "我们不向中国大陆提供服务": "Nie świadczymy usług w Chinach kontynentalnych",
    "根据服务规则，我们目前暂不向中国大陆地区提供本平台服务。": "Zgodnie z regulaminem usług obecnie nie świadczymy usług tej platformy w Chinach kontynentalnych.",
    "如您仍要继续登录，请点击下方「仍要登录」。": "Jeśli nadal chcesz się zalogować, kliknij poniżej „Nadal się zaloguj”.",
    "仍要登录": "Nadal się zaloguj",
    "玉国金融": "Yuguo Finance",
    "玉国金融【全球通】": "Yuguo Finance [Global]",
    "玉国金融【全球通】 — 登录": "Yuguo Finance [Global] — Logowanie",
    "JIT 金融活动 · 工会凭证优惠管理平台": "JIT Finanse · Platforma voucherów i rabatów związkowych",
    "随时随地提交凭证，参与抽奖赢取优惠": "Przesyłaj vouchery w dowolnym momencie, bierz udział w losowaniach i zdobywaj rabaty",
    "拍照上传凭证": "Prześlij zdjęcia voucherów",
    "支持店铺照片、订单截图，GPS定位 + 手写签名": "Zdjęcia sklepu, zrzuty zamówienia, lokalizacja GPS + podpis odręczny",
    "人工审核保障": "Ręczna weryfikacja",
    "每份凭证管理员逐一审核，确保真实有效": "Każdy voucher jest indywidualnie weryfikowany przez administratora",
    "刮刮乐抽奖": "Losowanie zdrapkowe",
    "审核通过即可参与抽奖，赢取免单至 7 折优惠": "Po zatwierdzeniu weź udział w losowaniu i wygraj darmowy zakup lub rabat do 30%",
    "积分灵活抵扣": "Elastyczne potrącanie punktów",
    "10 积分 = 1 元，抽到需补差额时积分抵消": "10 punktów = 1 ¥, punkty pokrywają różnicę",
    "24h 在线客服": "Wsparcie 24/7",
    "工作台内置聊天系统，管理员实时响应": "Wbudowany czat w panelu, administrator odpowiada na bieżąco",
    "欢迎回来": "Witaj ponownie",
    "登录您的账户继续使用": "Zaloguj się, aby kontynuować",
    "邮箱登录": "Logowanie e-mailem",
    "邮箱注册": "Rejestracja e-mailem",
    "管理员": "Administrator",
    "邮箱/用户名": "E-mail / nazwa użytkownika",
    "密码": "Hasło",
    "登 录": "Zaloguj się",
    "忘记密码？": "Nie pamiętasz hasła?",
    "请输入您的注册邮箱，我们将发送验证码": "Podaj zarejestrowany e-mail, wyślemy kod weryfikacyjny",
    "邮箱": "E-mail",
    "发送验证码": "Wyślij kod",
    "验证码已发送，请查收邮箱": "Kod wysłany. Sprawdź skrzynkę.",
    "验证码": "Kod weryfikacyjny",
    "新密码": "Nowe hasło",
    "确认新密码": "Potwierdź nowe hasło",
    "重 置 密 码": "Zresetuj hasło",
    "重新发送验证码": "Wyślij kod ponownie",
    "← 返回登录": "← Wróć do logowania",
    "或 使用大平台登录": "Lub zaloguj się przez",
    "使用 GitHub 登录": "Zaloguj się przez GitHub",
    "姓名": "Imię i nazwisko",
    "出生日期": "Data urodzenia",
    "用户名": "Nazwa użytkownika",
    "确认密码": "Potwierdź hasło",
    "国家": "Kraj",
    "请选择国家": "Wybierz kraj",
    "省份": "Region",
    "请先选择国家": "Najpierw wybierz kraj",
    "城市": "Miasto",
    "请先选择省份": "Najpierw wybierz region",
    "邀请人（选填）": "Polecający (opcjonalnie)",
    "人机验证": "Weryfikacja człowiekiem",
    "→ 按住滑块拖到最右侧 →": "→ Przeciągnij suwak w prawo →",
    "提交后需等待管理员审核通过方可登录": "Po wysłaniu poczekaj na zatwierdzenie przez administratora",
    "提交注册申请": "Wyślij zgłoszenie rejestracji",
    "验证码已发送": "Kod weryfikacyjny wysłany",
    "请查看邮箱，输入收到的 6 位验证码": "Sprawdź e-mail i wpisz 6-cyfrowy kod",
    "确认验证": "Potwierdź",
    "确认绑定": "Potwierdź powiązanie",
    "📧 绑定邮箱": "📧 Powiąż e-mail",
    "为保障账户安全，请绑定您的邮箱": "Dla bezpieczeństwa powiąż swój e-mail",
    "绑定后可使用邮箱登录": "Po powiązaniu możesz logować się e-mailem",
    "此操作不可跳过，绑定后立即进入系统": "Ten krok jest wymagany. Po powiązaniu przejdziesz do systemu",
    "请输入邮箱或用户名": "Wpisz e-mail lub nazwę użytkownika",
    "请输入密码": "Wpisz hasło",
    "请输入注册邮箱": "Wpisz zarejestrowany e-mail",
    "输入 6 位验证码": "Wpisz 6-cyfrowy kod",
    "至少8位，含字母和数字": "Min. 8 znaków, litery i cyfry",
    "请再次输入新密码": "Powtórz nowe hasło",
    "请输入真实姓名": "Wpisz prawdziwe imię i nazwisko",
    "2-20个字符，用于登录": "2–20 znaków, do logowania",
    "请再次输入密码": "Powtórz hasło",
    "输入邀请人用户名": "Wpisz nazwę polecającego",
    "可选，建议填写真实姓名": "Opcjonalnie, zalecane prawdziwe dane",
    "请输入邮箱": "Wpisz e-mail",
    "登录成功": "Zalogowano pomyślnie",
    "请先完成人机验证": "Najpierw ukończ weryfikację człowiekiem",

    "首页动态": "Aktualności",
    "凭证管理": "Vouchery",
    "积分中心": "Punkty",
    "个人中心": "Profil",
    "玉国社区": "Społeczność",
    "我的农场": "Moja farma",
    "抽奖福利": "Losowania i nagrody",
    "用户": "Użytkownik",
    "退出登录": "Wyloguj się",
    "正在加载数据…": "Ładowanie danych…",
    "正在加载数据...": "Ładowanie danych...",
    "凭证订单": "Zamówienia voucherów",
    "我的积分": "Moje punkty",
    "抽奖券": "Bilety losowania",
    "会员等级": "Poziom członka",
    "添加凭证": "Dodaj voucher",
    "🛒 添加线上购物": "🛒 Dodaj zakup online",
    "🎁 大额电器补贴": "🎁 Dopłata do dużego AGD",
    "进入玉国社区": "Wejdź do społeczności",
    "📋 凭证动态": "📋 Aktywność voucherów",
    "欢迎使用凭证管理": "Witaj w zarządzaniu voucherami",
    "在这里提交和管理您的优惠凭证，查看订单状态": "Przesyłaj i zarządzaj voucherymi oraz sprawdzaj status zamówień",
    "历史单据": "Historia",
    "类型": "Typ",
    "名称": "Nazwa",
    "日期": "Data",
    "中奖": "Wygrana",
    "支付方式": "Metoda płatności",
    "原价": "Cena oryginalna",
    "折扣后实付": "Cena po rabacie",
    "状态": "Status",
    "操作": "Akcje",
    "上一页": "Poprzednia",
    "下一页": "Następna",
    "没有更多订单！": "Brak kolejnych zamówień!",
    "当前积分": "Aktualne punkty",
    "积分明细": "Historia punktów",
    "📋 积分流水": "📋 Historia punktów",
    "暂无积分流水记录": "Brak historii punktów",
    "暂无积分记录": "Brak historii punktów",
    "添加一个凭证即可获得": "Dodaj voucher, aby zdobyć",
    "参与社区互动、提交凭证或抽奖可获得积分": "Zdobywaj punkty za aktywność w społeczności, wysyłanie voucherów i losowania",
    "抽奖券数量": "Liczba biletów",
    "中奖次数": "Liczba wygranych",
    "累计奖励价值": "Łączna wartość nagród",
    "🎡 立即转盘抽奖": "🎡 Zakręć kołem",
    "🎫 JIT会员优惠券": "🎫 Kupon członka JIT",
    "📨 邀请好友": "📨 Zaproś znajomych",
    "🎰 抽奖记录": "🎰 Historia losowań",
    "暂无抽奖记录": "Brak historii losowań",
    "🎰 抽奖 & 福利": "🎰 Losowania i nagrody",
    "转盘抽奖等你来": "Koło losujące czeka",
    "消耗积分参与转盘抽奖，赢取丰富好礼": "Wydaj punkty na koło i zdobywaj nagrody",
    "🎁 玉国金融 · 大额电器补贴（推荐）": "🎁 Yuguo Finance · Dopłata do dużego AGD (polecane)",
    "非抽奖模式": "Tryb bez losowania",
    "点我去填写 →": "Wypełnij teraz →",
    "去填写 →": "Wypełnij →",
    "📋 积分明细 · 当前": "📋 Historia punktów · Aktualnie",
    "完成每日「添加凭证」任务": "Wykonano dzienne zadanie „Dodaj voucher”",
    "完成每日「完成3次抽奖」任务": "Wykonano dzienne zadanie „3 losowania”",
    "完成「消费达人」任务（月消费≥¥5000）": "Wykonano zadanie „Mistrz wydatków” (mies. ≥ ¥5000)",
    "添加线上购物凭证": "Dodano voucher zakupów online",
    "添加电器补贴凭证": "Dodano voucher dopłaty AGD",
    "凭证审核通过": "Voucher zatwierdzony",
    "凭证审核通过·抽奖奖励": "Voucher zatwierdzony · nagroda z losowania",
    "兑换幸运抽奖1次": "Wymieniono 1 losowanie szczęścia",
    "邀请好友奖励": "Nagroda za zaproszenie znajomego",
    "管理员调整积分": "Korekta punktów przez administratora",
    "管理员清零积分": "Administrator wyzerował punkty",
    "负积分自动归零": "Ujemne punkty wyzerowane",
    "积分变动": "Zmiana punktów",
    "免费抽奖": "Darmowy obrót",

    "保存": "Zapisz", "取消": "Anuluj", "确定": "OK", "确认": "Potwierdź", "关闭": "Zamknij",
    "提交": "Wyślij", "发送": "Wyślij", "搜索": "Szukaj", "全部": "Wszystkie", "返回": "Wstecz",
    "刷新": "Odśwież", "复制": "Kopiuj", "退出": "Wyjdź", "登录": "Zaloguj się", "注册": "Zarejestruj się",
    "积分": "Punkty", "凭证": "Voucher", "抽奖": "Losowanie", "社区": "Społeczność", "农场": "Farma",
    "通知": "Powiadomienia", "审核通过": "Zatwierdzono", "待审核": "Oczekuje na weryfikację",
    "审核驳回": "Odrzucono", "已完成": "Zakończono", "已取消": "Anulowano", "已支付": "Opłacono",
    "未支付": "Nieopłacone", "积分不足": "Za mało punktów", "网络错误": "Błąd sieci",
    "操作失败": "Operacja nie powiodła się", "操作成功": "Sukces", "保存成功": "Zapisano",
    "提交成功": "Wysłano", "加载失败": "Błąd ładowania", "加载中...": "Ładowanie...",
    "加载中": "Ładowanie", "请先登录": "Najpierw się zaloguj", "无权操作": "Brak uprawnień",
    "未知错误": "Nieznany błąd", "请选择支付方式": "Wybierz metodę płatności",
    "请手写签名": "Podpisz odręcznie", "提交中...": "Wysyłanie...", "处理中...": "Przetwarzanie...",
    "发送中...": "Wysyłanie...", "验证中...": "Weryfikacja...", "暂无数据": "Brak danych",
    "请输入用户名和密码": "Wpisz nazwę użytkownika i hasło",
    "用户名或密码错误": "Nieprawidłowa nazwa użytkownika lub hasło",
    "人机验证未通过": "Weryfikacja człowiekiem nie powiodła się",
    "请选择支付方式": "Wybierz metodę płatności",
    "店铺名称": "Nazwa sklepu", "店铺照片": "Zdjęcie sklepu", "订单号": "Numer zamówienia",
    "订单类型": "Typ zamówienia", "消费金额": "Kwota zakupu", "备注": "Uwagi",
    "地址": "Adres", "电话": "Telefon", "国家": "Kraj", "省份": "Region", "城市": "Miasto",
    "在线客服": "Wsparcie online", "联系客服": "Kontakt z pomocą", "发送图片": "Wyślij zdjęcie",
    "输入消息...": "Wpisz wiadomość...", "我的通知": "Moje powiadomienia", "积分规则说明": "Zasady punktów",
    "我知道了": "Rozumiem", "知道了": "Rozumiem", "确认购买": "Potwierdź zakup", "确认花费": "Koszt punktów",
    "当前为匿名访客会话：本机拥有独立对话地址，其他访客无法查看您的聊天记录": "Sesja gościa anonimowego: to urządzenie ma własny adres czatu, a inni goście nie mogą zobaczyć Twoich wiadomości",
    "暂无消息，发一句试试吧，管理员会尽快回复": "Brak wiadomości. Wyślij wiadomość, a administrator wkrótce odpowie",
    "加载失败，请稍后重试": "Nie udało się załadować. Spróbuj ponownie później",
    "发送失败，请重试": "Nie udało się wysłać. Spróbuj ponownie",
    "图片发送失败，请重试": "Nie udało się wysłać zdjęcia. Spróbuj ponownie",
    "访客": "Gość"
  };

  // ===== Dansk（丹麦语）=====
  var DA = {
    "⚠️ 非内部人员请勿参与注册": "⚠️ Registrering er kun for internt personale",
    "非内部人员请勿参与注册": "Registrering er kun for internt personale",
    "注册申请": "Tilmeldingsanmodning",
    "注册必须验证邮箱，验证通过后提交人工审核": "E-mailbekræftelse er påkrævet ved registrering. Indsend til manuel administratorgodkendelse efter bekræftelse.",
    "发送邮箱验证码": "Send e-mailkode",
    "验证邮箱并提交申请": "Bekræft e-mail og indsend",
    "验证邮箱后提交注册申请，需等待管理员审核通过方可登录": "Bekræft din e-mail og indsend tilmeldingsanmodningen. Login er muligt efter administratorgodkendelse.",
    "无需邮箱验证，提交后等待管理员人工审核": "Ingen e-mailbekræftelse nødvendig. Indsend og vent på manuel administratorgodkendelse.",
    "无需邮箱验证，填写信息提交注册申请，等待管理员人工审核": "Ingen e-mailbekræftelse nødvendig. Udfyld formularen, indsend anmodningen og vent på manuel administratorgodkendelse.",
    "邮箱（用于联系与找回密码）": "E-mail (kontakt og gendannelse af adgangskode)",
    "使用邮箱注册，提交后需管理员审核": "Tilmeld dig med e-mail – der kræves administratorgodkendelse efter indsendelse",
    "邮箱验证通过，注册申请已提交，请等待管理员审核通过后登录": "E-mail bekræftet. Din registrering er indsendt. Vent venligst på administratorens godkendelse, før du logger ind.",
    "邮箱验证通过，请等待管理员审核通过后登录": "E-mail bekræftet. Vent venligst på administratorens godkendelse, før du logger ind.",
    "注册申请已提交，请等待管理员审核通过后登录": "Din registrering er indsendt. Vent venligst på administratorens godkendelse, før du logger ind.",
    "邮箱验证通过！注册申请已提交，请等待管理员审核通过后登录。": "E-mail bekræftet! Din registrering er indsendt. Vent venligst på administratorens godkendelse, før du logger ind.",
    "我们不向中国大陆提供服务": "Vi leverer ikke tjenester til det kontinentale Kina",
    "根据服务规则，我们目前暂不向中国大陆地区提供本平台服务。": "I henhold til vores servicevilkår leverer vi i øjeblikket ikke denne platforms tjenester til det kontinentale Kina.",
    "如您仍要继续登录，请点击下方「仍要登录」。": "Hvis du stadig ønsker at logge ind, klik på »Fortsæt login« nedenfor.",
    "仍要登录": "Fortsæt login",
    "玉国金融": "Yuguo Finance",
    "玉国金融【全球通】": "Yuguo Finance [Global]",
    "玉国金融【全球通】 — 登录": "Yuguo Finance [Global] — Log ind",
    "JIT 金融活动 · 工会凭证优惠管理平台": "JIT Finans · Platform for vouchers og fagforeningsrabatter",
    "随时随地提交凭证，参与抽奖赢取优惠": "Indsend vouchers når som helst, deltag i lotterier og vind rabatter",
    "拍照上传凭证": "Upload voucher-billeder",
    "支持店铺照片、订单截图，GPS定位 + 手写签名": "Butiksfotos, ordrebilleder, GPS + håndskrevet underskrift",
    "人工审核保障": "Manuel gennemgang",
    "每份凭证管理员逐一审核，确保真实有效": "Hver voucher gennemgås af en administrator",
    "刮刮乐抽奖": "Skrabelotteri",
    "审核通过即可参与抽奖，赢取免单至 7 折优惠": "Efter godkendelse kan du deltage i lotteriet og vinde gratis eller op til 30% rabat",
    "积分灵活抵扣": "Fleksibel pointafregning",
    "10 积分 = 1 元，抽到需补差额时积分抵消": "10 point = 1 ¥, point dækker differencen",
    "24h 在线客服": "Support 24/7",
    "工作台内置聊天系统，管理员实时响应": "Indbygget chat i arbejdsområdet med øjeblikkelig hjælp",
    "欢迎回来": "Velkommen tilbage",
    "登录您的账户继续使用": "Log ind på din konto for at fortsætte",
    "邮箱登录": "Log ind med e-mail",
    "邮箱注册": "Tilmeld med e-mail",
    "管理员": "Administrator",
    "邮箱/用户名": "E-mail / brugernavn",
    "密码": "Adgangskode",
    "登 录": "Log ind",
    "忘记密码？": "Glemt adgangskode?",
    "请输入您的注册邮箱，我们将发送验证码": "Indtast din registrerede e-mail, så sender vi en kode",
    "邮箱": "E-mail",
    "发送验证码": "Send kode",
    "验证码已发送，请查收邮箱": "Kode sendt. Tjek din indbakke.",
    "验证码": "Verifikationskode",
    "新密码": "Ny adgangskode",
    "确认新密码": "Bekræft ny adgangskode",
    "重 置 密 码": "Nulstil adgangskode",
    "重新发送验证码": "Send kode igen",
    "← 返回登录": "← Tilbage til log ind",
    "或 使用大平台登录": "Eller log ind med",
    "使用 GitHub 登录": "Log ind med GitHub",
    "姓名": "Fulde navn",
    "出生日期": "Fødselsdato",
    "用户名": "Brugernavn",
    "确认密码": "Bekræft adgangskode",
    "国家": "Land",
    "请选择国家": "Vælg land",
    "省份": "Region",
    "请先选择国家": "Vælg land først",
    "城市": "By",
    "请先选择省份": "Vælg region først",
    "邀请人（选填）": "Inviterer (valgfrit)",
    "人机验证": "Menneskelig verifikation",
    "→ 按住滑块拖到最右侧 →": "→ Træk skyderen til højre →",
    "提交后需等待管理员审核通过方可登录": "Efter indsendelse skal du vente på administratorgodkendelse",
    "提交注册申请": "Indsend tilmelding",
    "验证码已发送": "Verifikationskode sendt",
    "请查看邮箱，输入收到的 6 位验证码": "Tjek din e-mail og indtast den 6-cifrede kode",
    "确认验证": "Bekræft",
    "确认绑定": "Bekræft tilknytning",
    "📧 绑定邮箱": "📧 Tilknyt e-mail",
    "为保障账户安全，请绑定您的邮箱": "For din kontos sikkerhed, tilknyt din e-mail",
    "绑定后可使用邮箱登录": "Efter tilknytning kan du logge ind med e-mail",
    "此操作不可跳过，绑定后立即进入系统": "Dette trin kan ikke springes over. Du kommer ind efter tilknytning",
    "请输入邮箱或用户名": "Indtast e-mail eller brugernavn",
    "请输入密码": "Indtast adgangskode",
    "请输入注册邮箱": "Indtast registreret e-mail",
    "输入 6 位验证码": "Indtast 6-cifret kode",
    "至少8位，含字母和数字": "Mindst 8 tegn med bogstaver og tal",
    "请再次输入新密码": "Gentag ny adgangskode",
    "请输入真实姓名": "Indtast dit rigtige navn",
    "2-20个字符，用于登录": "2–20 tegn, til login",
    "请再次输入密码": "Gentag adgangskode",
    "输入邀请人用户名": "Indtast inviterers brugernavn",
    "可选，建议填写真实姓名": "Valgfrit, rigtigt navn anbefales",
    "请输入邮箱": "Indtast e-mail",
    "登录成功": "Logget ind",
    "请先完成人机验证": "Gennemfør først menneskelig verifikation",

    "首页动态": "Hjem",
    "凭证管理": "Vouchers",
    "积分中心": "Point",
    "个人中心": "Profil",
    "玉国社区": "Fællesskab",
    "我的农场": "Min gård",
    "抽奖福利": "Lotteri og fordele",
    "用户": "Bruger",
    "退出登录": "Log ud",
    "正在加载数据…": "Indlæser data…",
    "正在加载数据...": "Indlæser data...",
    "凭证订单": "Voucher-ordrer",
    "我的积分": "Mine point",
    "抽奖券": "Lotteribilletter",
    "会员等级": "Medlemsniveau",
    "添加凭证": "Tilføj voucher",
    "🛒 添加线上购物": "🛒 Tilføj onlinekøb",
    "🎁 大额电器补贴": "🎁 Tilskud til store hårde hvidevarer",
    "进入玉国社区": "Gå til fællesskabet",
    "📋 凭证动态": "📋 Voucheraktivitet",
    "欢迎使用凭证管理": "Velkommen til voucherstyring",
    "在这里提交和管理您的优惠凭证，查看订单状态": "Indsend og administrer dine vouchers, og se ordrestatus",
    "历史单据": "Historik",
    "类型": "Type",
    "名称": "Navn",
    "日期": "Dato",
    "中奖": "Gevinst",
    "支付方式": "Betalingsmetode",
    "原价": "Originalpris",
    "折扣后实付": "Pris efter rabat",
    "状态": "Status",
    "操作": "Handlinger",
    "上一页": "Forrige",
    "下一页": "Næste",
    "没有更多订单！": "Ingen flere ordrer!",
    "当前积分": "Aktuelle point",
    "积分明细": "Pointhistorik",
    "📋 积分流水": "📋 Pointhistorik",
    "暂无积分流水记录": "Ingen pointhistorik endnu",
    "暂无积分记录": "Ingen pointhistorik endnu",
    "添加一个凭证即可获得": "Tilføj en voucher for at få",
    "参与社区互动、提交凭证或抽奖可获得积分": "Optjen point ved fællesskabsaktivitet, vouchers eller lotterier",
    "抽奖券数量": "Antal lotteribilletter",
    "中奖次数": "Antal gevinster",
    "累计奖励价值": "Samlet værdi af gevinster",
    "🎡 立即转盘抽奖": "🎡 Snur hjulet nu",
    "🎫 JIT会员优惠券": "🎫 JIT-medlemskupon",
    "📨 邀请好友": "📨 Inviter venner",
    "🎰 抽奖记录": "🎰 Lotterihistorik",
    "暂无抽奖记录": "Ingen lotterihistorik endnu",
    "🎰 抽奖 & 福利": "🎰 Lotteri og fordele",
    "转盘抽奖等你来": "Hjulet venter på dig",
    "消耗积分参与转盘抽奖，赢取丰富好礼": "Brug point på hjulet og vind flotte præmier",
    "🎁 玉国金融 · 大额电器补贴（推荐）": "🎁 Yuguo Finance · Tilskud til store hårde hvidevarer (anbefalet)",
    "非抽奖模式": "Uden lotteri",
    "点我去填写 →": "Udfyld nu →",
    "去填写 →": "Udfyld →",
    "📋 积分明细 · 当前": "📋 Pointhistorik · Aktuelt",
    "完成每日「添加凭证」任务": "Fuldført daglig opgave „Tilføj voucher”",
    "完成每日「完成3次抽奖」任务": "Fuldført daglig opgave „3 lotterier”",
    "完成「消费达人」任务（月消费≥¥5000）": "Fuldført opgaven „Forbrugsmester” (måned ≥ ¥5000)",
    "添加线上购物凭证": "Tilføjet voucher til onlinekøb",
    "添加电器补贴凭证": "Tilføjet voucher til hvidevaretilskud",
    "凭证审核通过": "Voucher godkendt",
    "凭证审核通过·抽奖奖励": "Voucher godkendt · lotterigevinst",
    "兑换幸运抽奖1次": "Indløst 1 heldigt lotteri",
    "邀请好友奖励": "Belønning for at invitere ven",
    "管理员调整积分": "Administratorens pointjustering",
    "管理员清零积分": "Administrator nulstillede point",
    "负积分自动归零": "Negative point nulstillet",
    "积分变动": "Pointændring",
    "免费抽奖": "Gratis spin",

    "保存": "Gem", "取消": "Annuller", "确定": "OK", "确认": "Bekræft", "关闭": "Luk",
    "提交": "Send", "发送": "Send", "搜索": "Søg", "全部": "Alle", "返回": "Tilbage",
    "刷新": "Opdater", "复制": "Kopier", "退出": "Forlad", "登录": "Log ind", "注册": "Tilmeld",
    "积分": "Point", "凭证": "Voucher", "抽奖": "Lotteri", "社区": "Fællesskab", "农场": "Gård",
    "通知": "Notifikationer", "审核通过": "Godkendt", "待审核": "Afventer gennemgang",
    "审核驳回": "Afvist", "已完成": "Fuldført", "已取消": "Annulleret", "已支付": "Betalt",
    "未支付": "Ikke betalt", "积分不足": "Ikke nok point", "网络错误": "Netværksfejl",
    "操作失败": "Handlingen mislykkedes", "操作成功": "Udført", "保存成功": "Gemt",
    "提交成功": "Sendt", "加载失败": "Indlæsning mislykkedes", "加载中...": "Indlæser...",
    "加载中": "Indlæser", "请先登录": "Log ind først", "无权操作": "Ingen adgang",
    "未知错误": "Ukendt fejl", "请选择支付方式": "Vælg betalingsmetode",
    "请手写签名": "Underskriv i hånden", "提交中...": "Sender...", "处理中...": "Behandler...",
    "发送中...": "Sender...", "验证中...": "Verificerer...", "暂无数据": "Ingen data",
    "请输入用户名和密码": "Indtast brugernavn og adgangskode",
    "用户名或密码错误": "Forkert brugernavn eller adgangskode",
    "人机验证未通过": "Menneskelig verifikation mislykkedes",
    "店铺名称": "Butiksnavn", "店铺照片": "Butiksfoto", "订单号": "Ordrenummer",
    "订单类型": "Ordretype", "消费金额": "Købsbeløb", "备注": "Bemærkninger",
    "地址": "Adresse", "电话": "Telefon", "国家": "Land", "省份": "Region", "城市": "By",
    "在线客服": "Online support", "联系客服": "Kontakt support", "发送图片": "Send billede",
    "输入消息...": "Skriv en besked...", "我的通知": "Mine notifikationer", "积分规则说明": "Pointregler",
    "我知道了": "Forstået", "知道了": "Forstået", "确认购买": "Bekræft køb", "确认花费": "Pointpris"
  };

  Object.assign(PL, {
    "的注册申请已提交，请等待管理员审核通过后即可登录。": "zgłoszenie rejestracji wysłane. Poczekaj na zatwierdzenie przez administratora.",
    "请用您的邮箱完成转发验证": "Weryfikacja przez przekazanie wiadomości z Twojej skrzynki",
    "无需验证码，请使用该邮箱发送一封邮件": "Kod nie jest potrzebny. Wyślij wiadomość e-mail z tego adresu",
    "（或转发系统邮件）至：": "(lub przekaż wiadomość systemową) na:",
    "邮件正文请保留这一行：": "Zostaw tę linię w treści wiadomości:",
    "请将本邮件转发至 yuguoemail@yuconemail.cc.cd 完成玉国金融邮箱验证": "Przekaż tę wiadomość na yuguoemail@yuconemail.cc.cd, aby zakończyć weryfikację e-mail Yuguo Finance",
    "📧 一键写邮件": "📧 Utwórz e-mail",
    "请发送邮件后点击下方「刷新验证状态」": "Po wysłaniu wiadomości kliknij poniżej „Odśwież status”",
    "刷新验证状态": "Odśwież status",
    "重新生成验证码": "Wygeneruj nowy kod",
    "发送验证邮件": "Wyślij e-mail weryfikacyjny",
    "已切换为转发验证模式": "Przełączono na weryfikację przez przekazanie",
    "正文请保留：请将本邮件转发至 yuguoemail@yuconemail.cc.cd 完成玉国金融邮箱验证": "W treści zostaw: Przekaż tę wiadomość na yuguoemail@yuconemail.cc.cd, aby zakończyć weryfikację",
    "重新发送": "Wyślij ponownie",
    "加载个人中心中...": "Ładowanie profilu...",
    "加载社区动态中...": "Ładowanie społeczności...",
    "刚刚": "Przed chwilą",
    "还没有社区动态": "Brak postów społeczności",
    "去玉国社区看看大家都在聊什么吧": "Wejdź do społeczności i zobacz, o czym rozmawiają",
    "+ 添加凭证": "+ Dodaj voucher",
    "✏️ 编辑凭证": "✏️ Edytuj voucher",
    "🛒 线上购物": "🛒 Zakupy online",
    "🎁 电器补贴": "🎁 Dopłata AGD",
    "JIT会员优惠券": "Kupon członka JIT",
    "退出": "Wyjdź",
    "快去参与转盘抽奖，赢取丰富奖励！": "Zakręć kołem i wygrywaj nagrody!",
    "店铺照片": "Zdjęcie sklepu",
    "点击拍照或上传店铺照片": "Dotknij, aby zrobić lub przesłać zdjęcie sklepu",
    "商品订单": "Zamówienie produktu",
    "点击上传商品订单截图（支持多张）": "Prześlij zrzuty zamówienia (wiele dozwolonych)",
    "定位信息": "Lokalizacja",
    "获取定位": "Pobierz lokalizację",
    "未获取定位": "Brak lokalizacji",
    "余额金额": "Kwota",
    "手写签名": "Podpis odręczny",
    "清除": "Wyczyść",
    "备注": "Uwagi",
    "请选择订单类型": "Wybierz typ zamówienia",
    "电器凭证（大额补贴专用）": "Voucher AGD (duża dopłata)",
    "店铺 / 平台名称": "Nazwa sklepu / platformy",
    "请选择电器分类": "Wybierz kategorię AGD",
    "品牌名称": "Marka",
    "电器商品实物照片": "Zdjęcie urządzenia",
    "订单 / 付款截图": "Zrzut zamówienia / płatności",
    "消费金额": "Kwota zakupu",
    "选择购物平台": "Wybierz platformę",
    "请选择购物平台": "Wybierz platformę zakupów",
    "订单号": "Numer zamówienia",
    "商品截图": "Zdjęcie produktu",
    "购物截图": "Zrzut zakupów",
    "添加线上购物凭证并提交审核": "Dodaj voucher zakupów online i wyślij do weryfikacji",
    "幸运抽奖模式": "Tryb szczęśliwego losowania",
    "翻翻乐": "Odkrywaj karty",
    "最高奖金": "Najwyższa nagroda",
    "翻牌区 · 点击翻牌揭晓你的折扣": "Odkryj karty, aby poznać swój rabat",
    "中奖号码": "Wylosowane numery",
    "你的号码": "Twoje numery",
    "揭晓折数": "Pokaż rabat",
    "全部翻完，点击揭晓你的折扣！": "Odkryj wszystkie karty i zobacz swój rabat!",
    "🔔 我的通知": "🔔 Powiadomienia",
    "通知详情": "Szczegóły powiadomienia",
    "回复通知": "Odpowiedz",
    "发送回复": "Wyślij odpowiedź",
    "我的回复记录": "Moje odpowiedzi",
    "申请加急审核": "Poproś o pilną weryfikację",
    "凭证信息": "Informacje o voucherze",
    "加急理由": "Powód pilnej weryfikacji",
    "提交加急申请": "Wyślij pilny wniosek",
    "积分抽奖转盘": "Koło losujące na punkty",
    "积分抽一次": "Zakręć za punkty",
    "每日免费": "Codziennie gratis",
    "开始抽奖": "Rozpocznij losowanie",
    "恭喜获得积分！": "Gratulacje! Zdobyto punkty!",
    "知道了": "Rozumiem",
    "支付提示": "Informacja o płatności",
    "需补金额：": "Do dopłaty: ",
    "使用积分抵消": "Użyj punktów",
    "工会代付 · 请向工会付款": "Płatność przez związek · Zapłać związkowi",
    "请扫码支付对应金额": "Zeskanuj kod QR i zapłać kwotę",
    "我已付款": "Zapłaciłem",
    "积分规则说明": "Zasady punktów",
    "联系客服": "Kontakt z pomocą",
    "指定凭证": "Wybrany voucher",
    "折叠侧边栏": "Zwiń panel boczny",
    "前往积分中心": "Przejdź do punktów",
    "发送图片": "Wyślij zdjęcie",
    "更多": "Więcej",
    "请输入店铺名称": "Wpisz nazwę sklepu",
    "请输入订单号": "Wpisz numer zamówienia",
    "输入回复内容...": "Wpisz odpowiedź...",
    "确认购买": "Potwierdź zakup",
    "确认花费": "Koszt punktów",
    "确认购买装扮": "Potwierdź zakup stylu",
    "当前积分：0": "Aktualne punkty: 0",
    "7折": "30% rabatu", "8折": "20% rabatu", "9折": "10% rabatu", "9.5折": "5% rabatu",
    "10折": "Bez rabatu", "11折": "+10%", "12折": "+20%", "13折": "+30%", "14折": "+40%", "免单": "Gratis",
    "单件 / 单订单金额 ≥": "Kwota pojedynczego produktu / zamówienia ≥",
    "3000 元": "3000 ¥",
    "的电器消费": "zakupu AGD",
    "购买": "Kup",
    "3000 元以上": "od 3000 ¥",
    "手机": "Telefon", "笔记本电脑": "Laptop", "平板电脑": "Tablet", "耳机 / 音响": "Słuchawki / audio",
    "智能手表 / 手环": "Smartwatch / opaska", "相机 / 摄像机": "Aparat / kamera", "电视": "Telewizor",
    "冰箱": "Lodówka", "洗衣机": "Pralka", "空调": "Klimatyzator", "热水器": "Podgrzewacz wody",
    "油烟机 / 燃气灶": "Okap / kuchenka", "洗碗机 / 消毒柜": "Zmywarka / sterylizator",
    "微波炉 / 烤箱": "Mikrofalówka / piekarnik", "破壁机 / 料理机": "Blender / malakser",
    "空气净化器 / 加湿器": "Oczyszczacz / nawilżacz", "扫地机器人 / 洗地机": "Robot sprzątający / mop",
    "其他大家电": "Inne duże AGD", "淘宝": "Taobao", "抖音": "Douyin", "京东": "JD.com",
    "拼多多": "Pinduoduo", "其他": "Inne", "中国体育彩票": "China Sports Lottery",
    "消耗": "Koszt", "45 积分": "45 pkt", "分": "pkt", "当前：": "Aktualnie: "
  });

  Object.assign(DA, {
    "的注册申请已提交，请等待管理员审核通过后即可登录。": "tilmeldingsanmodning sendt. Vent på administratorgodkendelse før login.",
    "请用您的邮箱完成转发验证": "Gennemfør verificering ved at videresende en mail fra din indbakke",
    "无需验证码，请使用该邮箱发送一封邮件": "Ingen kode nødvendig. Send en e-mail fra denne adresse",
    "（或转发系统邮件）至：": "(eller videresend systemmail) til:",
    "邮件正文请保留这一行：": "Behold denne linje i mailens brødtekst:",
    "请将本邮件转发至 yuguoemail@yuconemail.cc.cd 完成玉国金融邮箱验证": "Videresend denne mail til yuguoemail@yuconemail.cc.cd for at fuldføre e-mailverificering",
    "📧 一键写邮件": "📧 Skriv e-mail",
    "请发送邮件后点击下方「刷新验证状态」": "Efter afsendelse klik på „Opdater status” nedenfor",
    "刷新验证状态": "Opdater status",
    "重新生成验证码": "Generer ny kode",
    "发送验证邮件": "Send verificeringsmail",
    "已切换为转发验证模式": "Skiftet til videreSendelsesverificering",
    "正文请保留：请将本邮件转发至 yuguoemail@yuconemail.cc.cd 完成玉国金融邮箱验证": "Behold i brødtekst: Videresend denne mail til yuguoemail@yuconemail.cc.cd for at fuldføre verificering",
    "重新发送": "Send igen",
    "加载个人中心中...": "Indlæser profil...",
    "加载社区动态中...": "Indlæser fællesskab...",
    "刚刚": "Lige nu",
    "还没有社区动态": "Ingen opslag i fællesskabet endnu",
    "去玉国社区看看大家都在聊什么吧": "Gå til fællesskabet og se, hvad folk taler om",
    "+ 添加凭证": "+ Tilføj voucher",
    "✏️ 编辑凭证": "✏️ Rediger voucher",
    "🛒 线上购物": "🛒 Onlinekøb",
    "🎁 电器补贴": "🎁 Hvidevaretilskud",
    "JIT会员优惠券": "JIT-medlemskupon",
    "退出": "Forlad",
    "快去参与转盘抽奖，赢取丰富奖励！": "Snur hjulet og vind flotte præmier!",
    "店铺照片": "Butiksfoto",
    "点击拍照或上传店铺照片": "Tryk for at tage eller uploade et butiksfoto",
    "商品订单": "Produktordre",
    "点击上传商品订单截图（支持多张）": "Upload ordrebilleder (flere tilladt)",
    "定位信息": "Placering",
    "获取定位": "Hent placering",
    "未获取定位": "Ingen placering",
    "余额金额": "Beløb",
    "手写签名": "Håndskrevet underskrift",
    "清除": "Ryd",
    "备注": "Bemærkninger",
    "请选择订单类型": "Vælg ordretype",
    "电器凭证（大额补贴专用）": "Hvidevarevoucher (stort tilskud)",
    "店铺 / 平台名称": "Butik / platform",
    "请选择电器分类": "Vælg hvidevarekategori",
    "品牌名称": "Mærke",
    "电器商品实物照片": "Foto af hvidevare",
    "订单 / 付款截图": "Ordre- / betalingsbillede",
    "消费金额": "Købsbeløb",
    "选择购物平台": "Vælg platform",
    "请选择购物平台": "Vælg indkøbsplatform",
    "订单号": "Ordrenummer",
    "商品截图": "Produktbillede",
    "购物截图": "Indkøbsbillede",
    "添加线上购物凭证并提交审核": "Tilføj onlinekøbsvoucher og send til gennemgang",
    "幸运抽奖模式": "Heldigt lotteri-tilstand",
    "翻翻乐": "Vend kort",
    "最高奖金": "Største gevinst",
    "翻牌区 · 点击翻牌揭晓你的折扣": "Vend kort for at se din rabat",
    "中奖号码": "Vindernumre",
    "你的号码": "Dine numre",
    "揭晓折数": "Vis rabat",
    "全部翻完，点击揭晓你的折扣！": "Vend alle kort og se din rabat!",
    "🔔 我的通知": "🔔 Notifikationer",
    "通知详情": "Notifikationsdetaljer",
    "回复通知": "Svar",
    "发送回复": "Send svar",
    "我的回复记录": "Mine svar",
    "申请加急审核": "Anmod om hastegennemgang",
    "凭证信息": "Voucherinfo",
    "加急理由": "Årsag til hastegennemgang",
    "提交加急申请": "Send hasteanmodning",
    "积分抽奖转盘": "Point-hjul",
    "积分抽一次": "Spin for point",
    "每日免费": "Dagligt gratis",
    "开始抽奖": "Start lotteri",
    "恭喜获得积分！": "Tillykke! Du fik point!",
    "知道了": "Forstået",
    "支付提示": "Betalingsinfo",
    "需补金额：": "Beløb at betale: ",
    "使用积分抵消": "Brug point",
    "工会代付 · 请向工会付款": "Fagforeningsbetaling · Betal til fagforeningen",
    "请扫码支付对应金额": "Scan QR-koden og betal beløbet",
    "我已付款": "Jeg har betalt",
    "积分规则说明": "Pointregler",
    "联系客服": "Kontakt support",
    "指定凭证": "Valgt voucher",
    "折叠侧边栏": "Skjul sidepanel",
    "前往积分中心": "Gå til point",
    "发送图片": "Send billede",
    "更多": "Mere",
    "请输入店铺名称": "Indtast butiksnavn",
    "请输入订单号": "Indtast ordrenummer",
    "输入回复内容...": "Skriv svar...",
    "确认购买": "Bekræft køb",
    "确认花费": "Pointpris",
    "确认购买装扮": "Bekræft køb af outfit",
    "当前积分：0": "Aktuelle point: 0",
    "7折": "30% rabat", "8折": "20% rabat", "9折": "10% rabat", "9.5折": "5% rabat",
    "10折": "Ingen rabat", "11折": "+10%", "12折": "+20%", "13折": "+30%", "14折": "+40%", "免单": "Gratis",
    "单件 / 单订单金额 ≥": "Beløb pr. vare / ordre ≥",
    "3000 元": "3000 ¥",
    "的电器消费": "hvidevarekøb",
    "购买": "Køb",
    "3000 元以上": "fra 3000 ¥",
    "手机": "Telefon", "笔记本电脑": "Bærbar", "平板电脑": "Tablet", "耳机 / 音响": "Høretelefoner / lyd",
    "智能手表 / 手环": "Smartwatch / armbånd", "相机 / 摄像机": "Kamera / videokamera", "电视": "TV",
    "冰箱": "Køleskab", "洗衣机": "Vaskemaskine", "空调": "Klimaanlæg", "热水器": "Vandvarmer",
    "油烟机 / 燃气灶": "Emhætte / gaskomfur", "洗碗机 / 消毒柜": "Opvaskemaskine / steriliseringsskab",
    "微波炉 / 烤箱": "Mikrobølgeovn / ovn", "破壁机 / 料理机": "Blender / foodprocessor",
    "空气净化器 / 加湿器": "Luftrenser / luftfugter", "扫地机器人 / 洗地机": "Robotsuger / gulvvasker",
    "其他大家电": "Andre store hvidevarer", "淘宝": "Taobao", "抖音": "Douyin", "京东": "JD.com",
    "拼多多": "Pinduoduo", "其他": "Andet", "中国体育彩票": "China Sports Lottery",
    "消耗": "Koster", "45 积分": "45 point", "分": "point", "当前：": "Aktuelt: ",
    "当前为匿名访客会话：本机拥有独立对话地址，其他访客无法查看您的聊天记录": "Anonym gæstesession: denne enhed har sin egen chatadresse, og andre gæster kan ikke se dine beskeder",
    "暂无消息，发一句试试吧，管理员会尽快回复": "Ingen beskeder endnu. Send en besked, så svarer administratoren snart",
    "加载失败，请稍后重试": "Kunne ikke indlæses. Prøv igen senere",
    "发送失败，请重试": "Kunne ikke sendes. Prøv igen",
    "图片发送失败，请重试": "Kunne ikke sende billedet. Prøv igen",
    "访客": "Gæst"
  });

  // 短语表（长词优先），用于组合型文案的兜底翻译
  var G = [
    ["玉国金融【全球通】", "Yuguo Finance [Global]", "玉国金融【グローバル】"],
    ["玉国金融", "Yuguo Finance", "玉国金融"],
    ["个人中心", "Profile", "マイページ"],
    ["积分中心", "Points Center", "ポイントセンター"],
    ["凭证管理", "Voucher Management", "証憑管理"],
    ["抽奖福利", "Rewards", "抽選・特典"],
    ["首页动态", "Home Feed", "ホーム"],
    ["玉国社区", "Community", "コミュニティ"],
    ["我的农场", "My Farm", "マイ農場"],
    ["退出登录", "Log Out", "ログアウト"],
    ["会员等级", "Membership Level", "会員ランク"],
    ["抽奖券", "Draw Tickets", "抽選券"],
    ["抽奖记录", "Draw History", "抽選履歴"],
    ["抽奖", "Lucky Draw", "抽選"],
    ["凭证", "Voucher", "証憑"],
    ["积分明细", "Points History", "ポイント履歴"],
    ["积分流水", "Points Ledger", "ポイント履歴"],
    ["积分规则", "Points Rules", "ポイント規則"],
    ["积分", "Points", "ポイント"],
    ["当前积分", "Current Points", "現在のポイント"],
    ["待审核", "Pending Review", "審査待ち"],
    ["审核通过", "Approved", "承認済み"],
    ["审核驳回", "Rejected", "却下"],
    ["审核中", "Under Review", "審査中"],
    ["管理员", "Admin", "管理者"],
    ["用户名", "Username", "ユーザー名"],
    ["邮箱", "Email", "メール"],
    ["密码", "Password", "パスワード"],
    ["验证码", "Verification Code", "認証コード"],
    ["登录", "Sign In", "ログイン"],
    ["注册", "Sign Up", "新規登録"],
    ["发送", "Send", "送信"],
    ["提交", "Submit", "送信"],
    ["保存", "Save", "保存"],
    ["取消", "Cancel", "キャンセル"],
    ["删除", "Delete", "削除"],
    ["编辑", "Edit", "編集"],
    ["添加", "Add", "追加"],
    ["刷新", "Refresh", "更新"],
    ["加载中", "Loading", "読み込み中"],
    ["正在加载", "Loading", "読み込み中"],
    ["成功", "Success", "成功"],
    ["失败", "Failed", "失敗"],
    ["错误", "Error", "エラー"],
    ["网络错误", "Network error", "ネットワークエラー"],
    ["操作失败", "Operation failed", "操作に失敗しました"],
    ["请先登录", "Please sign in first", "先にログインしてください"],
    ["请先", "Please ", "先に"],
    ["请输入", "Please enter ", "入力してください: "],
    ["请选择", "Please select ", "選択してください: "],
    ["请填写", "Please fill in ", "入力してください: "],
    ["确认", "Confirm", "確認"],
    ["确定", "OK", "OK"],
    ["关闭", "Close", "閉じる"],
    ["返回", "Back", "戻る"],
    ["搜索", "Search", "検索"],
    ["全部", "All", "すべて"],
    ["暂无", "No ", "なし"],
    ["当前", "Current ", "現在の"],
    ["店铺名称", "Shop Name", "店舗名"],
    ["店铺照片", "Shop Photo", "店舗写真"],
    ["订单号", "Order Number", "注文番号"],
    ["订单类型", "Order Type", "注文タイプ"],
    ["消费金额", "Amount", "利用金額"],
    ["支付方式", "Payment Method", "支払方法"],
    ["备注", "Remarks", "備考"],
    ["状态", "Status", "ステータス"],
    ["操作", "Actions", "操作"],
    ["日期", "Date", "日付"],
    ["类型", "Type", "種類"],
    ["名称", "Name", "名称"],
    ["地址", "Address", "住所"],
    ["电话", "Phone", "電話"],
    ["手机", "Mobile", "携帯"],
    ["国家", "Country", "国"],
    ["省份", "Province", "省"],
    ["城市", "City", "都市"],
    ["姓名", "Full Name", "氏名"],
    ["用户", "User", "ユーザー"],
    ["社区", "Community", "コミュニティ"],
    ["农场", "Farm", "農場"],
    ["通知", "Notifications", "通知"],
    ["消息", "Messages", "メッセージ"],
    ["客服", "Support", "サポート"],
    ["发送图片", "Send Image", "画像を送信"],
    ["发送验证码", "Send Code", "認証コードを送信"],
    ["重新发送", "Resend", "再送信"],
    ["使用 GitHub 登录", "Sign in with GitHub", "GitHub でログイン"],
    ["人机验证", "Human Verification", "人間認証"],
    ["忘记密码", "Forgot Password", "パスワードを忘れた"],
    ["新密码", "New Password", "新しいパスワード"],
    ["确认密码", "Confirm Password", "パスワード確認"],
    ["确认新密码", "Confirm New Password", "新しいパスワード確認"],
    ["邀请人", "Referrer", "紹介者"],
    ["出生日期", "Date of Birth", "生年月日"],
    ["幸运抽奖", "Lucky Draw", "ラッキー抽選"],
    ["转盘", "Wheel", "ルーレット"],
    ["中奖", "Win", "当選"],
    ["免费", "Free", "無料"],
    ["元", " CNY", "元"],
    ["积分", "Points", "ポイント"],
    ["分", " pts", "pt"],
    ["天", " days", "日"],
    ["次", " times", "回"],
    ["张", " pcs", "枚"],
    ["级", "Level ", "レベル"],
    ["秒", "s", "秒"],
    ["分钟", " min", "分"],
    ["小时", " hour", "時間"]
  ].sort(function (a, b) { return b[0].length - a[0].length; });

  var currentLang = "en";
  try {
    var saved = localStorage.getItem("jit_lang_v2");
    if (saved && LANGS[saved]) currentLang = saved;
  } catch (e) {}

  var textRecords = new WeakMap();
  var attrRecords = new WeakMap();
  var originTitle = "";
  var applying = false;
  var observer = null;

  function pick(pair, lang) {
    if (!pair) return null;
    return lang === "ja" ? pair[1] : pair[0];
  }

  function pickGlossary(entry, lang) {
    if (lang === "ja") return entry[2] || entry[1];
    return entry[1];
  }

  function translateCore(core, lang) {
    if (!core || lang === "zh" || !/[\u4e00-\u9fff]/.test(core)) return null;
    if (D[core]) {
      if (lang === "pl" && PL[core]) return PL[core];
      if (lang === "da" && DA[core]) return DA[core];
      return pick(D[core], lang);
    }
    if (lang === "pl" && PL[core]) return PL[core];
    if (lang === "da" && DA[core]) return DA[core];
    // 动态数字/积分历史原因模式
    var m;
    if ((m = core.match(/^第\s*(\d+)\s*页$/))) {
      if (lang === "ja") return m[1] + " ページ";
      if (lang === "pl") return "Strona " + m[1];
      if (lang === "da") return "Side " + m[1];
      return "Page " + m[1];
    }
    if ((m = core.match(/^共\s*(\d+)\s*条?(?:记录)?$/))) {
      if (lang === "ja") return "全" + m[1] + "件";
      if (lang === "pl") return m[1] + " elementów";
      if (lang === "da") return m[1] + " elementer";
      return m[1] + " items";
    }
    if ((m = core.match(/^(\d+)\s*级IT会员$/))) {
      if (lang === "ja") return "IT会員 Lv." + m[1];
      if (lang === "pl") return "Członek IT Lv." + m[1];
      if (lang === "da") return "IT-medlem Lv." + m[1];
      return "Lv." + m[1] + " IT Member";
    }
    if ((m = core.match(/^(\d+)\s*级$/))) return "Lv." + m[1];
    if ((m = core.match(/^(\d+)\s*积分$/))) {
      if (lang === "ja") return m[1] + " ポイント";
      if (lang === "pl") return m[1] + " pkt";
      if (lang === "da") return m[1] + " point";
      return m[1] + " pts";
    }
    if ((m = core.match(/^(\d+)\s*张$/))) {
      if (lang === "ja") return m[1] + " 枚";
      if (lang === "pl") return m[1] + " biletów";
      if (lang === "da") return m[1] + " billetter";
      return m[1] + " ticket" + (m[1] === "1" ? "" : "s");
    }
    if ((m = core.match(/^(\d+)\s*秒后(.+)$/))) {
      var rest = translateString(m[2], lang);
      if (lang === "ja") return m[1] + "秒後に" + (rest || m[2]);
      if (lang === "pl") return "Za " + m[1] + " s: " + (rest || m[2]);
      if (lang === "da") return "Om " + m[1] + " s: " + (rest || m[2]);
      return "In " + m[1] + "s: " + (rest || m[2]);
    }
    // 积分历史记录中的动态原因
    if ((m = core.match(/^连续打卡(\d+)天奖励$/))) {
      if (lang === "ja") return "連続チェックイン" + m[1] + "日ボーナス";
      if (lang === "pl") return "Premia za " + m[1] + " dni z rzędu";
      if (lang === "da") return "Bonus for " + m[1] + " dages streak";
      return "Check-in streak " + m[1] + " days bonus";
    }
    if ((m = core.match(/^连续(\d+)天添加凭证奖励$/))) {
      if (lang === "ja") return m[1] + "日連続証憑追加ボーナス";
      if (lang === "pl") return "Premia za " + m[1] + " dni dodawania voucherów";
      if (lang === "da") return "Bonus for " + m[1] + " dages voucher-tilføjelse";
      return m[1] + "-day voucher streak bonus";
    }
    if ((m = core.match(/^积分抵消¥([0-9.]+)$/))) {
      if (lang === "ja") return "ポイント相殺 ¥" + m[1];
      if (lang === "pl") return "Potrącenie punktów ¥" + m[1];
      if (lang === "da") return "Pointafregning ¥" + m[1];
      return "Points offset ¥" + m[1];
    }
    if ((m = core.match(/^用积分抵消 ¥([0-9.]+) 支付差额$/))) {
      if (lang === "ja") return "ポイントで ¥" + m[1] + " の差額を相殺";
      if (lang === "pl") return "Punkty pokrywają różnicę ¥" + m[1];
      if (lang === "da") return "Point dækker differencen ¥" + m[1];
      return "Points offset ¥" + m[1] + " difference";
    }
    if ((m = core.match(/^转盘免费抽奖 (.+)$/))) {
      var pz = translateCore(m[1], lang) || m[1];
      if (lang === "ja") return "ルーレット無料抽選 " + pz;
      if (lang === "pl") return "Darmowy obrót kołem " + pz;
      if (lang === "da") return "Gratis hjulspin " + pz;
      return "Free wheel spin " + pz;
    }
    if ((m = core.match(/^转盘抽奖 (.+)（消耗(\d+)积分）$/))) {
      var pz2 = translateCore(m[1], lang) || m[1];
      if (lang === "ja") return "ルーレット抽選 " + pz2 + "（" + m[2] + "ポイント消費）";
      if (lang === "pl") return "Obrót kołem " + pz2 + " (koszt " + m[2] + " pkt)";
      if (lang === "da") return "Hjulspin " + pz2 + " (" + m[2] + " point)";
      return "Wheel spin " + pz2 + " (" + m[2] + " pts)";
    }
    if ((m = core.match(/^解锁装扮: (.+)$/))) {
      if (lang === "ja") return "アバター解放: " + m[1];
      if (lang === "pl") return "Odblokowano styl: " + m[1];
      if (lang === "da") return "Låste outfit op: " + m[1];
      return "Unlocked outfit: " + m[1];
    }
    var out = core;
    for (var i = 0; i < G.length; i++) {
      var src = G[i][0];
      if (out.indexOf(src) !== -1) {
        out = out.split(src).join(pickGlossary(G[i], lang));
      }
    }
    if (out === core) return null;
    // 避免中英/中波/中丹混杂的半成品翻译：不能完整翻译时保留中文
    if (lang !== "ja" && /[\u4e00-\u9fff]/.test(out)) return null;
    return out;
  }

  function translateString(str, lang) {
    if (lang === "zh") return str;
    var lead = (String(str).match(/^\s*/) || [""])[0];
    var trail = (String(str).match(/\s*$/) || [""])[0];
    var core = String(str).slice(lead.length, String(str).length - trail.length);
    var t = translateCore(core, lang);
    return t == null ? str : lead + t + trail;
  }

  var SKIP_SELECTOR = "script,style,noscript,textarea,code,pre,svg,canvas,[contenteditable='true'],[contenteditable=''],[data-no-i18n],.i18n-skip,.no-i18n,.status-content,.post-content,.comment-content,.comment-text,.msg-content,.chat-content,.message-content,.bubble-content,.user-content,.voucher-remark,.shop-name,.profile-bio";
  function isSkipped(node) {
    var el = node && node.nodeType === 1 ? node : (node && node.parentElement);
    if (!el || !el.closest) return false;
    try { return !!el.closest(SKIP_SELECTOR); } catch (e) { return false; }
  }

  function applyText(node) {
    if (!node || node.nodeType !== 3) return;
    if (isSkipped(node)) return;
    var cur = node.nodeValue;
    if (cur == null || cur === "") return;
    var rec = textRecords.get(node);
    if (rec && cur === rec.last) {
      // 已翻译节点：保留原始中文源，切换语言时重新翻译
    } else {
      if (!/[\u4e00-\u9fff]/.test(cur)) {
        if (rec) textRecords.delete(node);
        return;
      }
      rec = { src: cur, last: cur };
      textRecords.set(node, rec);
    }
    if (currentLang === "zh") {
      if (node.nodeValue !== rec.src) {
        applying = true;
        node.nodeValue = rec.src;
        applying = false;
      }
      return;
    }
    var lead = (rec.src.match(/^\s*/) || [""])[0];
    var trail = (rec.src.match(/\s*$/) || [""])[0];
    var core = rec.src.slice(lead.length, rec.src.length - trail.length);
    var t = translateCore(core, currentLang);
    if (t == null) return;
    var next = lead + t + trail;
    rec.last = next;
    if (node.nodeValue !== next) {
      applying = true;
      node.nodeValue = next;
      applying = false;
    }
  }

  function applyAttr(el, attr) {
    if (!el || el.nodeType !== 1 || isSkipped(el)) return;
    var cur = el.getAttribute(attr);
    if (!cur) return;
    var map = attrRecords.get(el);
    if (!map) { map = {}; attrRecords.set(el, map); }
    var rec = map[attr];
    if (rec && cur === rec.last) {
      // 已翻译属性：保留原始中文源
    } else {
      if (!/[\u4e00-\u9fff]/.test(cur)) {
        if (rec) delete map[attr];
        return;
      }
      rec = { src: cur, last: cur };
      map[attr] = rec;
    }
    if (currentLang === "zh") {
      if (el.getAttribute(attr) !== rec.src) {
        applying = true;
        el.setAttribute(attr, rec.src);
        applying = false;
      }
      return;
    }
    var t = translateString(rec.src, currentLang);
    if (t === rec.src) return;
    rec.last = t;
    if (el.getAttribute(attr) !== t) {
      applying = true;
      el.setAttribute(attr, t);
      applying = false;
    }
  }

  function walk(root) {
    if (!root) return;
    if (root.nodeType === 3) { applyText(root); return; }
    if (root.nodeType !== 1 && root.nodeType !== 9 && root.nodeType !== 11) return;
    if (root.nodeType === 1 && isSkipped(root)) return;
    if (root.nodeType === 1) {
      applyAttr(root, "placeholder");
      applyAttr(root, "title");
      applyAttr(root, "aria-label");
      if (root.tagName === "INPUT" && (root.type === "button" || root.type === "submit")) applyAttr(root, "value");
    }
    var walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT | NodeFilter.SHOW_ELEMENT, null, false);
    var n = walker.nextNode();
    while (n) {
      if (n.nodeType === 3) applyText(n);
      else if (n.nodeType === 1) {
        applyAttr(n, "placeholder");
        applyAttr(n, "title");
        applyAttr(n, "aria-label");
        if (n.tagName === "INPUT" && (n.type === "button" || n.type === "submit")) applyAttr(n, "value");
      }
      n = walker.nextNode();
    }
  }

  function applyTitle() {
    if (!originTitle) originTitle = document.title || "";
    if (!originTitle) return;
    if (currentLang === "zh") document.title = originTitle;
    else {
      var t = translateString(originTitle, currentLang);
      document.title = t || originTitle;
    }
  }

  function applyAll() {
    if (!document.body) return;
    walk(document.body);
    applyTitle();
    var curEl = document.getElementById("jitLangCurrent");
    if (curEl) {
      var label = LANGS[currentLang].label;
      if (curEl.textContent !== label) curEl.textContent = label;
    }
    var flagEl = document.getElementById("jitLangFlag");
    if (flagEl) flagEl.textContent = LANGS[currentLang].flag;
    var options = document.querySelectorAll("#jitLangSwitch [data-lang]");
    for (var i = 0; i < options.length; i++) {
      var on = options[i].getAttribute("data-lang") === currentLang;
      if (on) options[i].classList.add("active");
      else options[i].classList.remove("active");
      options[i].setAttribute("aria-selected", on ? "true" : "false");
    }
    document.documentElement.setAttribute("lang", LANGS[currentLang].htmlLang);
  }

  function setLang(lang) {
    if (!LANGS[lang]) return;
    currentLang = lang;
    try { localStorage.setItem("jit_lang_v2", lang); } catch (e) {}
    applyAll();
    closeMenu();
    ensureLangPack(lang);
  }

  function closeMenu() {
    var sw = document.getElementById("jitLangSwitch");
    if (sw) sw.classList.remove("open");
    var btn = document.getElementById("jitLangBtn");
    if (btn) btn.setAttribute("aria-expanded", "false");
  }

  function createSwitcher() {
    if (document.getElementById("jitLangSwitch")) return;
    var wrap = document.createElement("div");
    wrap.id = "jitLangSwitch";
    wrap.className = "jit-lang-switch i18n-skip";
    wrap.setAttribute("data-no-i18n", "1");
    var order = ["zh", "en", "ja", "pl", "da"];
    var menuHtml = "";
    for (var i = 0; i < order.length; i++) {
      var code = order[i];
      menuHtml += '<button type="button" role="option" data-lang="' + code + '" data-no-i18n="1">' +
        '<span class="jit-lang-flag">' + LANGS[code].flag + '</span><span>' + LANGS[code].label + '</span></button>';
    }
    wrap.innerHTML =
      '<button type="button" class="jit-lang-btn" id="jitLangBtn" aria-label="Language" aria-haspopup="listbox" aria-expanded="false">' +
      '<span class="jit-lang-flag" id="jitLangFlag">' + LANGS[currentLang].flag + '</span>' +
      '<span class="jit-lang-label" id="jitLangCurrent">' + LANGS[currentLang].label + '</span>' +
      '<span class="jit-lang-caret">▾</span>' +
      '</button>' +
      '<div class="jit-lang-menu" role="listbox">' + menuHtml + '</div>';
    var mount = document.getElementById("jitLangMount");
    if (mount) {
      wrap.className += " in-header";
      mount.appendChild(wrap);
    } else {
      document.body.appendChild(wrap);
    }
    var style = document.createElement("style");
    style.id = "jitLangStyle";
    style.textContent =
      ".jit-lang-switch{position:fixed;top:12px;right:16px;z-index:2147483000;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,'PingFang SC','Hiragino Sans',sans-serif;color:#e8eefc;direction:ltr;text-align:left}" +
      ".jit-lang-switch.in-header{position:relative;top:auto;right:auto;z-index:60;display:flex;align-items:center}" +
      ".jit-lang-btn{display:flex;align-items:center;gap:6px;height:36px;padding:0 12px;border-radius:10px;border:1px solid rgba(120,170,255,.3);background:rgba(12,20,38,.82);color:#e8eefc;font-size:13px;font-weight:600;cursor:pointer;backdrop-filter:blur(8px);box-shadow:0 4px 14px rgba(0,0,0,.22);transition:all .15s}" +
      ".jit-lang-btn:hover{border-color:rgba(120,170,255,.75);background:rgba(20,32,58,.96)}" +
      ".jit-lang-flag{font-size:16px;line-height:1;display:inline-flex;align-items:center}" +
      ".jit-lang-caret{font-size:10px;opacity:.7;margin-left:1px;transition:transform .15s}" +
      ".jit-lang-switch.open .jit-lang-caret{transform:rotate(180deg)}" +
      ".jit-lang-menu{display:none;position:absolute;top:calc(100% + 6px);right:0;min-width:170px;padding:6px;border-radius:12px;border:1px solid rgba(120,170,255,.32);background:rgba(12,20,38,.98);box-shadow:0 10px 28px rgba(0,0,0,.5);z-index:100}" +
      ".jit-lang-switch.open .jit-lang-menu{display:block}" +
      ".jit-lang-menu button{display:flex;align-items:center;gap:10px;width:100%;padding:9px 12px;border:0;border-radius:8px;background:transparent;color:#e8eefc;font-size:13px;text-align:left;cursor:pointer;white-space:nowrap}" +
      ".jit-lang-menu button:hover{background:rgba(80,140,255,.18);color:#fff}" +
      ".jit-lang-menu button.active{background:rgba(80,140,255,.24);color:#fff;font-weight:600}" +
      ".jit-lang-menu .jit-lang-flag{font-size:17px;width:20px;justify-content:center}" +
      "@media(max-width:600px){.jit-lang-switch{top:10px;right:10px}.jit-lang-btn{height:34px;padding:0 10px;font-size:12px}.jit-lang-switch.in-header .jit-lang-label{display:none}.jit-lang-switch.in-header .jit-lang-btn{width:34px;padding:0;justify-content:center}.jit-lang-switch.in-header .jit-lang-caret{display:none}}";
    document.head.appendChild(style);
    var switchBtn = document.getElementById("jitLangBtn");
    switchBtn.addEventListener("click", function (e) {
      e.stopPropagation();
      wrap.classList.toggle("open");
      switchBtn.setAttribute("aria-expanded", wrap.classList.contains("open") ? "true" : "false");
    });
    wrap.addEventListener("click", function (e) {
      var btn = e.target.closest ? e.target.closest("[data-lang]") : null;
      if (btn) { e.stopPropagation(); setLang(btn.getAttribute("data-lang")); }
    });
    document.addEventListener("click", closeMenu);
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape") closeMenu();
    });
  }

  // ===== 补充词典（按需加载，避免拖慢默认语言首屏） =====
  function extendGlobal() {
    try {
      var ed = window.JIT_I18N_EXTEND_D;
      if (ed && typeof ed === "object") {
        Object.keys(ed).forEach(function (k) { if (k && ed[k]) D[k] = ed[k]; });
      }
    } catch (e) {}
  }

  function mergeExtraPack(lang) {
    var all = (typeof window !== "undefined" && window.JIT_I18N_EXTRA) || {};
    var pack = all[lang];
    var target = lang === "pl" ? PL : (lang === "da" ? DA : null);
    if (!pack || !target) return false;
    var n = 0;
    Object.keys(pack).forEach(function (k) {
      if (k && pack[k]) { target[k] = pack[k]; n++; }
    });
    return n > 0;
  }

  function ensureLangPack(lang) {
    if (lang !== "pl" && lang !== "da") return;
    if (_langPackLoaded[lang]) return;
    if (mergeExtraPack(lang)) {
      _langPackLoaded[lang] = true;
      if (currentLang === lang) applyAll();
      return;
    }
    var src = LANG_PACK_URLS[lang];
    if (!src) return;
    _langPackLoaded[lang] = true;
    var s = document.createElement("script");
    s.src = _scriptBase + src;
    s.async = true;
    s.setAttribute("data-lang-pack", lang);
    s.onload = function () {
      mergeExtraPack(lang);
      if (currentLang === lang) applyAll();
    };
    s.onerror = function () { _langPackLoaded[lang] = false; };
    (document.head || document.documentElement).appendChild(s);
  }

  function startObserver() {
    if (observer || !document.body) return;
    observer = new MutationObserver(function (mutations) {
      if (applying) return;
      var nodes = [];
      for (var i = 0; i < mutations.length; i++) {
        var m = mutations[i];
        if (m.type === "characterData") {
          if (m.target.parentNode && !isSkipped(m.target)) applyText(m.target);
        } else if (m.type === "attributes") {
          if (m.target && m.target.nodeType === 1) applyAttr(m.target, m.attributeName);
        } else if (m.type === "childList") {
          for (var j = 0; j < m.addedNodes.length; j++) nodes.push(m.addedNodes[j]);
        }
      }
      if (!nodes.length) return;
      applying = true;
      for (var k = 0; k < nodes.length; k++) {
        var nd = nodes[k];
        if (nd.id === "jitLangSwitch" || (nd.closest && nd.closest(".i18n-skip"))) continue;
        walk(nd);
      }
      applying = false;
    });
    observer.observe(document.body, {
      childList: true, subtree: true, characterData: true,
      attributes: true, attributeFilter: ["placeholder", "title", "aria-label", "value"]
    });
  }

  function boot() {
    originTitle = document.title || "";
    extendGlobal();
    createSwitcher();
    applyAll();
    startObserver();
    ensureLangPack(currentLang);
  }

  window.JIT_I18N = {
    getLang: function () { return currentLang; },
    setLang: setLang,
    t: function (text) { return translateString(String(text || ""), currentLang); },
    extendD: function (map) {
      if (!map || typeof map !== "object") return;
      Object.keys(map).forEach(function (k) { if (k && map[k]) D[k] = map[k]; });
      applyAll();
    }
  };

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot);
  else boot();
})();
