$root = $PSScriptRoot
$src = Get-Content (Join-Path $root 'index.html') -Raw -Encoding utf8
$out = $src

$out = $out.Replace('<html lang="ar" dir="rtl" data-assets="assets/">', '<html lang="en" dir="ltr" data-assets="../assets/">')
$out = $out.Replace('<title>Mero Focus | مؤقّت تركيز ومهام وتقارير</title>', '<title>Mero Focus | A focus timer, tasks and reports</title>')
$out = $out.Replace('<meta name="description" content="تطبيق مجاني يجمع مؤقّت بومودورو والمهام والتذكيرات والتقارير. يعمل دون إنترنت، بالعربية والإنجليزية، وبياناتك تبقى على جهازك.">', '<meta name="description" content="A free app that brings a Pomodoro timer, tasks, reminders and reports together. Works offline in Arabic and English, with your data on your device.">')
$out = $out.Replace('<meta property="og:title" content="Mero Focus | مؤقّت تركيز ومهام وتقارير">', '<meta property="og:title" content="Mero Focus | A focus timer, tasks and reports">')
$out = $out.Replace('<meta property="og:description" content="مؤقّت بومودورو ومهام وتذكيرات وتقارير في تطبيق واحد مجاني. يعمل دون إنترنت، وبياناتك تبقى على جهازك.">', '<meta property="og:description" content="A Pomodoro timer, tasks, reminders and reports in one free app. Works offline, and your data stays on your device.">')
$out = $out.Replace('href="assets/app-icon.png" type="image/png"', 'href="../assets/app-icon.png" type="image/png"')
$out = $out.Replace('<link rel="alternate" hreflang="en" href="en/index.html">', '<link rel="alternate" hreflang="en" href="index.html">')
$out = $out.Replace('<link rel="alternate" hreflang="ar" href="index.html">', '<link rel="alternate" hreflang="ar" href="../index.html">')
$out = $out.Replace('href="styles.css', 'href="../styles.css')
$out = $out.Replace('src="i18n.js"', 'src="../i18n.js"').Replace('src="app.js"', 'src="../app.js"')
$out = $out.Replace('<a href="en/index.html" lang="en" hreflang="en">EN</a>', '<a href="index.html" lang="en" hreflang="en" class="is-current" aria-current="page">EN</a>')
$out = $out.Replace('<a href="index.html" lang="ar" hreflang="ar" class="is-current" aria-current="page">العربية</a>', '<a href="../index.html" lang="ar" hreflang="ar">العربية</a>')
$out = $out.Replace('aria-label="فتح القائمة"', 'aria-label="Open menu"')
$out = $out.Replace('src="assets/', 'src="../assets/')
$out = $out.Replace('data-src="assets/', 'data-src="../assets/')
$out = $out.Replace('href="assets/', 'href="../assets/')
$out = $out.Replace('href="downloads/', 'href="../downloads/')
$out = $out.Replace('content="assets/', 'content="../assets/')

$alts = @(
  @('شاشة المؤقّت في تطبيق ميرو فوكس أثناء جلسة تركيز مرتبطة بمهمة', 'The focus timer in Mero Focus during a session linked to a task'),
  @('شاشة جلسة التركيز', 'The focus session screen'),
  @('شاشة مهام اليوم', 'The tasks for today screen'),
  @('شاشة التذكيرات', 'The reminders screen'),
  @('إشعار الجلسة على شاشة الهاتف', 'The session notification on the phone'),
  @('النافذة العائمة فوق شاشة الهاتف', 'The floating chip above the phone screen'),
  @('ودجتات التطبيق على الشاشة الرئيسية', 'The app widgets on the home screen'),
  @('لقطة من قسم التقارير: نظرة عامة على أهداف اليوم والأسبوع', 'Reports screenshot: overview of today and weekly goals'),
  @('لقطة من قسم التقارير: العرض الشهري ورسم ساعات التركيز', 'Reports screenshot: monthly view with a focus time chart'),
  @('لقطة من قسم التقارير: ملاحظات لك والأسبوع الماضي', 'Reports screenshot: insights and last week'),
  @('لقطة من قسم التقارير: السلاسل والتقويم الشهري', 'Reports screenshot: streaks and the monthly calendar'),
  @('لقطة من قسم التقارير: تفاصيل جلسات يوم واحد', 'Reports screenshot: sessions of a single day'),
  @('لقطة من قسم التقارير: توزيع وقت التركيز', 'Reports screenshot: focus time distribution'),
  @('لقطة من قسم التقارير: ساعات الذروة', 'Reports screenshot: peak hours heatmap'),
  @('لقطة من قسم التقارير: أجزاء اليوم', 'Reports screenshot: day parts breakdown'),
  @('لقطة من قسم التقارير: الإنجازات والأوسمة', 'Reports screenshot: achievements and medals'),
  @('لقطة من قسم التقارير: المشاركة والتصدير', 'Reports screenshot: sharing and export options'),
  @('لقطة من قسم التقارير: معاينة الصورة قبل المشاركة', 'Reports screenshot: image preview before sharing')
)
foreach ($pair in $alts) {
  $out = $out.Replace('alt="' + $pair[0] + '"', 'alt="' + $pair[1] + '"')
}

$schemaEn = @'
  {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    "inLanguage": "en",
    "mainEntity": [
      {"@type":"Question","name":"Is the app free?","acceptedAnswer":{"@type":"Answer","text":"Yes. Every feature is available with no subscription and no ads."}},
      {"@type":"Question","name":"Is it open source?","acceptedAnswer":{"@type":"Answer","text":"Yes. The code is available on GitHub under the MIT License."}},
      {"@type":"Question","name":"Does it work offline?","acceptedAnswer":{"@type":"Answer","text":"Yes. Your tasks, sessions, reports and settings are stored on your device, and current features need no internet. You can also back up your data to a folder you choose in Settings and restore it on a new phone."}},
      {"@type":"Question","name":"Does it support Arabic?","acceptedAnswer":{"@type":"Answer","text":"Yes. The interface is available in Arabic and English, with full right-to-left support."}},
      {"@type":"Question","name":"Does the timer keep going if I leave the app?","acceptedAnswer":{"@type":"Answer","text":"Yes. It keeps running in the background with a notification showing the time left. On some phones, battery settings may stop it."}},
      {"@type":"Question","name":"What is the floating chip for?","acceptedAnswer":{"@type":"Answer","text":"It shows your task, the time left and the session phase above other apps. Tap it to return to the app."}},
      {"@type":"Question","name":"Are there home screen widgets?","acceptedAnswer":{"@type":"Answer","text":"Yes: one for today’s tasks with a play button on each, and one for your focus summary."}},
      {"@type":"Question","name":"Can I export reports?","acceptedAnswer":{"@type":"Answer","text":"Yes: a text summary, a ready-to-share image, or a CSV file."}},
      {"@type":"Question","name":"Why does the app ask for permissions?","acceptedAnswer":{"@type":"Answer","text":"Notifications for sessions and reminders, and display over other apps for the floating chip. The battery optimization exemption is optional."}},
      {"@type":"Question","name":"How do I download the app and which build should I choose?","acceptedAnswer":{"@type":"Answer","text":"The main button downloads the arm64-v8a build for most modern phones. If your device is 32-bit, choose the armeabi-v7a build, or x86_64 for emulators. The app requires Android 8.0 or later."}}
    ]
  }
'@
$out = [regex]::Replace($out, '(?s)<script type="application/ld\+json">.*?</script>', ('<script type="application/ld+json">' + "`n" + $schemaEn + '</script>'))

[IO.File]::WriteAllText((Join-Path $root 'en\index.html'), $out, [Text.UTF8Encoding]::new($false))
Write-Output 'wrote en/index.html'
