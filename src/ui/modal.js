import { I18n } from '../data/i18n.js';

export const Modal = {
    _previouslyFocused: null,
    _keydownHandler: null,

    show(title, content) {
        const container = document.getElementById('modalContainer');
        if (!container) return;
        this._previouslyFocused = document.activeElement;

        container.innerHTML = `
            <div class="modal-overlay">
                <div class="modal-content" role="dialog" aria-modal="true" aria-labelledby="modalTitle">
                    <div class="modal-header">
                        <h2 id="modalTitle"></h2>
                        <button type="button" class="modal-close" aria-label=""></button>
                    </div>
                    <div class="modal-body"></div>
                </div>
            </div>
        `;
        container.querySelector('#modalTitle').textContent = title;
        const closeBtn = container.querySelector('.modal-close');
        closeBtn.innerHTML = '<svg class="icon" aria-hidden="true" focusable="false"><use href="#i-x"></use></svg>';
        closeBtn.setAttribute('aria-label', I18n.t('close'));
        closeBtn.addEventListener('click', () => this.close());
        // Legal copy below is static, trusted, in-repo content.
        container.querySelector('.modal-body').innerHTML = content;
        container.querySelector('.modal-overlay').addEventListener('click', (e) => {
            if (e.target === e.currentTarget) this.close();
        });

        document.body.style.overflow = 'hidden';
        this._keydownHandler = (e) => this._onKeydown(e);
        document.addEventListener('keydown', this._keydownHandler, true);
        closeBtn.focus();
    },

    _onKeydown(e) {
        if (e.key === 'Escape') { e.preventDefault(); this.close(); return; }
        if (e.key !== 'Tab') return;
        const dialog = document.querySelector('.modal-content');
        if (!dialog) return;
        const focusable = [...dialog.querySelectorAll(
            'a[href], button:not([disabled]), input, textarea, select, [tabindex]:not([tabindex="-1"])'
        )].filter((el) => el.offsetParent !== null);
        if (!focusable.length) return;
        const first = focusable[0];
        const last = focusable[focusable.length - 1];
        if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
        else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    },

    close() {
        const container = document.getElementById('modalContainer');
        if (container) container.replaceChildren();
        document.body.style.overflow = '';
        if (this._keydownHandler) {
            document.removeEventListener('keydown', this._keydownHandler, true);
            this._keydownHandler = null;
        }
        this._previouslyFocused?.focus?.();
        this._previouslyFocused = null;
    },

    showPrivacy() {
        const lang = I18n.language;
        let content = '';

        if (lang === 'ar') {
            content = `
                <h3><svg class="icon modal-inline-icon" aria-hidden="true" focusable="false"><use href="#i-shield"></use></svg> سياسة الخصوصية</h3>
                <p><strong>تاريخ السريان:</strong> 16 يناير 2026</p>

                <h3>1. المعلومات التي نجمعها</h3>
                <p>نحن في darnafull (منزلنا الممتلئ) نحترم خصوصيتك ونلتزم بحماية بياناتك الشخصية. نجمع المعلومات التالية:</p>
                <ul>
                    <li><strong>ملفات تعريف الارتباط (Cookies):</strong> نستخدم ملفات تعريف الارتباط لتحسين تجربة المستخدم وتحليل استخدام الموقع عبر Google Analytics.</li>
                    <li><strong>التعليقات:</strong> عند كتابة تعليق، نقوم بتخزين الاسم (اختياري) والنص والمعرف الفريد للمتصفح (Client ID).</li>
                    <li><strong>بيانات التصفح:</strong> نجمع بيانات مجهولة حول كيفية استخدامك للموقع لتحسين الخدمة.</li>
                </ul>

                <h3>2. استخدام Google Analytics و Google AdSense</h3>
                <ul>
                    <li><strong>Google Analytics:</strong> نستخدم Google Analytics لتحليل حركة المرور على الموقع. يتم جمع البيانات بشكل مجهول ولا تحتوي على معلومات شخصية محددة.</li>
                    <li><strong>Google AdSense:</strong> قد نعرض إعلانات من Google AdSense. قد تستخدم Google ملفات تعريف الارتباط لعرض إعلانات مخصصة بناءً على زياراتك السابقة.</li>
                </ul>

                <h3>3. استضافة الفيديو والخصوصية</h3>
                <p>تُعرض مقاطع الفيديو كملفات مباشرة من Internet Archive داخل مشغّل Darnafull. جميع المحتويات المعروضة مناسبة للجميع ومتوافقة مع معايير المحتوى الآمن.</p>
                <ul>
                    <li>لا نجمع عمداً معلومات شخصية من المستخدمين دون موافقتهم.</li>
                    <li>المحتوى المعروض آمن وخالٍ من المحتوى غير اللائق.</li>
                    <li>نوصي بمراقبة استخدام الموقع للحفاظ على تجربة آمنة.</li>
                </ul>

                <h3>4. التعليقات والبيانات المخزنة</h3>
                <ul>
                    <li>يتم تخزين التعليقات في قاعدة بيانات PostgreSQL آمنة.</li>
                    <li>نستخدم معرف فريد للمتصفح (Client ID) لمنع التعليقات المكررة - لا يتم ربطه بهويتك الشخصية.</li>
                    <li>يمكنك حذف تعليقك بالنقر مرتين عليه.</li>
                </ul>

                <h3>5. حقوقك</h3>
                <ul>
                    <li>يمكنك تعطيل ملفات تعريف الارتباط من إعدادات المتصفح.</li>
                    <li>يمكنك طلب حذف بياناتك في أي وقت.</li>
                    <li>يمكنك إلغاء الاشتراك في الإعلانات المخصصة عبر <a href="https://www.google.com/settings/ads" target="_blank">إعدادات إعلانات Google</a>.</li>
                </ul>

                <div class="highlight-box">
                    <p><strong><svg class="icon modal-inline-icon is-alert" aria-hidden="true" focusable="false"><use href="#i-alert"></use></svg> ملاحظة مهمة:</strong> نحن لا نبيع أو نشارك بياناتك الشخصية مع أطراف ثالثة باستثناء الخدمات الضرورية مثل Google Analytics وInternet Archive.</p>
                </div>

                <h3>6. الاتصال</h3>
                <p>إذا كان لديك أي أسئلة حول سياسة الخصوصية، يرجى التواصل معنا عبر البريد الإلكتروني.</p>
            `;
        } else if (lang === 'en') {
            content = `
                <h3><svg class="icon modal-inline-icon" aria-hidden="true" focusable="false"><use href="#i-shield"></use></svg> Privacy Policy</h3>
                <p><strong>Effective Date:</strong> January 16, 2026</p>

                <h3>1. Information We Collect</h3>
                <p>At darnafull (Our Full Home), we respect your privacy and are committed to protecting your personal data. We collect the following information:</p>
                <ul>
                    <li><strong>Cookies:</strong> We use cookies to improve user experience and analyze site usage via Google Analytics.</li>
                    <li><strong>Comments:</strong> When you post a comment, we store your name (optional), text, and unique browser identifier (Client ID).</li>
                    <li><strong>Browsing Data:</strong> We collect anonymous data about how you use the site to improve our service.</li>
                </ul>

                <h3>2. Use of Google Analytics & Google AdSense</h3>
                <ul>
                    <li><strong>Google Analytics:</strong> We use Google Analytics to analyze site traffic. Data is collected anonymously and does not contain specific personal information.</li>
                    <li><strong>Google AdSense:</strong> We may display ads from Google AdSense. Google may use cookies to show personalized ads based on your previous visits.</li>
                </ul>

                <h3>3. Video Hosting & Privacy</h3>
                <p>Videos play as direct files from the Internet Archive in Darnafull’s own player. All content displayed is suitable for everyone and complies with safe content standards.</p>
                <ul>
                    <li>We do not knowingly collect personal information from users without their consent.</li>
                    <li>Content displayed is safe and free from inappropriate material.</li>
                    <li>We recommend monitoring site usage to maintain a safe experience.</li>
                </ul>

                <h3>4. Comments & Stored Data</h3>
                <ul>
                    <li>Comments are stored in a secure PostgreSQL database.</li>
                    <li>We use a unique browser identifier (Client ID) to prevent duplicate comments - it is not linked to your personal identity.</li>
                    <li>You can delete your comment by double-clicking it.</li>
                </ul>

                <h3>5. Your Rights</h3>
                <ul>
                    <li>You can disable cookies from your browser settings.</li>
                    <li>You can request deletion of your data at any time.</li>
                    <li>You can opt out of personalized ads via <a href="https://www.google.com/settings/ads" target="_blank">Google Ads Settings</a>.</li>
                </ul>

                <div class="highlight-box">
                    <p><strong><svg class="icon modal-inline-icon is-alert" aria-hidden="true" focusable="false"><use href="#i-alert"></use></svg> Important Note:</strong> We do not sell or share your personal data with third parties except for necessary services like Google Analytics and the Internet Archive.</p>
                </div>

                <h3>6. Contact</h3>
                <p>If you have any questions about our privacy policy, please contact us via email.</p>
            `;
        } else if (lang === 'fr') {
            content = `
                <h3><svg class="icon modal-inline-icon" aria-hidden="true" focusable="false"><use href="#i-shield"></use></svg> Politique de Confidentialité</h3>
                <p><strong>Date d'entrée en vigueur:</strong> 16 janvier 2026</p>

                <h3>1. Informations que nous collectons</h3>
                <p>Chez darnafull (Notre Maison Pleine), nous respectons votre vie privée et nous nous engageons à protéger vos données personnelles. Nous collectons les informations suivantes:</p>
                <ul>
                    <li><strong>Cookies:</strong> Nous utilisons des cookies pour améliorer l'expérience utilisateur et analyser l'utilisation du site via Google Analytics.</li>
                    <li><strong>Commentaires:</strong> Lorsque vous publiez un commentaire, nous stockons votre nom (facultatif), votre texte et votre identifiant de navigateur unique (Client ID).</li>
                    <li><strong>Données de navigation:</strong> Nous collectons des données anonymes sur la façon dont vous utilisez le site pour améliorer notre service.</li>
                </ul>

                <h3>2. Utilisation de Google Analytics et Google AdSense</h3>
                <ul>
                    <li><strong>Google Analytics:</strong> Nous utilisons Google Analytics pour analyser le trafic du site. Les données sont collectées de manière anonyme et ne contiennent pas d'informations personnelles spécifiques.</li>
                    <li><strong>Google AdSense:</strong> Nous pouvons afficher des publicités de Google AdSense. Google peut utiliser des cookies pour afficher des publicités personnalisées en fonction de vos visites précédentes.</li>
                </ul>

                <h3>3. Hébergement vidéo et confidentialité</h3>
                <p>Les vidéos sont lues en fichiers directs depuis Internet Archive dans le lecteur Darnafull. Tout le contenu affiché est adapté à tous et conforme aux normes de contenu sécurisé.</p>
                <ul>
                    <li>Nous ne collectons pas sciemment d'informations personnelles des utilisateurs sans leur consentement.</li>
                    <li>Le contenu affiché est sûr et exempt de matériel inapproprié.</li>
                    <li>Nous recommandons de surveiller l'utilisation du site pour maintenir une expérience sûre.</li>
                </ul>

                <h3>4. Commentaires et données stockées</h3>
                <ul>
                    <li>Les commentaires sont stockés dans une base de données PostgreSQL sécurisée.</li>
                    <li>Nous utilisons un identifiant de navigateur unique (Client ID) pour empêcher les commentaires en double - il n'est pas lié à votre identité personnelle.</li>
                    <li>Vous pouvez supprimer votre commentaire en double-cliquant dessus.</li>
                </ul>

                <h3>5. Vos droits</h3>
                <ul>
                    <li>Vous pouvez désactiver les cookies depuis les paramètres de votre navigateur.</li>
                    <li>Vous pouvez demander la suppression de vos données à tout moment.</li>
                    <li>Vous pouvez vous désabonner des publicités personnalisées via les <a href="https://www.google.com/settings/ads" target="_blank">paramètres des annonces Google</a>.</li>
                </ul>

                <div class="highlight-box">
                    <p><strong><svg class="icon modal-inline-icon is-alert" aria-hidden="true" focusable="false"><use href="#i-alert"></use></svg> Note importante:</strong> Nous ne vendons ni ne partageons vos données personnelles avec des tiers, sauf pour les services nécessaires comme Google Analytics et Internet Archive.</p>
                </div>

                <h3>6. Contact</h3>
                <p>Si vous avez des questions sur notre politique de confidentialité, veuillez nous contacter par email.</p>
            `;
        } else {
            content = `
                <h3><svg class="icon modal-inline-icon" aria-hidden="true" focusable="false"><use href="#i-shield"></use></svg> プライバシーポリシー</h3>
                <p><strong>発効日:</strong> 2026年1月16日</p>

                <h3>1. 収集する情報</h3>
                <p>darnafull（私たちの満ちた家）では、お客様のプライバシーを尊重し、個人データの保護に努めています。次の情報を収集します:</p>
                <ul>
                    <li><strong>Cookie:</strong> ユーザーエクスペリエンスを向上させ、Google Analyticsを通じてサイトの使用状況を分析するためにCookieを使用します。</li>
                    <li><strong>コメント:</strong> コメントを投稿すると、名前（任意）、テキスト、固有のブラウザ識別子（Client ID）を保存します。</li>
                    <li><strong>閲覧データ:</strong> サービスを改善するために、サイトの使用方法に関する匿名データを収集します。</li>
                </ul>

                <h3>2. Google AnalyticsとGoogle AdSenseの使用</h3>
                <ul>
                    <li><strong>Google Analytics:</strong> サイトのトラフィックを分析するためにGoogle Analyticsを使用します。データは匿名で収集され、特定の個人情報は含まれません。</li>
                    <li><strong>Google AdSense:</strong> Google AdSenseからの広告を表示する場合があります。Googleは、以前の訪問に基づいてパーソナライズされた広告を表示するためにCookieを使用する場合があります。</li>
                </ul>

                <h3>3. 動画ホスティングとプライバシー</h3>
                <p>動画はInternet Archiveの直接ファイルをDarnafullのプレーヤーで再生します。表示されるすべてのコンテンツは誰にでも適しており、安全なコンテンツ基準に準拠しています。</p>
                <ul>
                    <li>ユーザーの同意なしに故意に個人情報を収集することはありません。</li>
                    <li>表示されるコンテンツは安全で、不適切な素材を含みません。</li>
                    <li>安全な体験を維持するために、サイトの使用を監視することをお勧めします。</li>
                </ul>

                <h3>4. コメントと保存データ</h3>
                <ul>
                    <li>コメントは安全なPostgreSQLデータベースに保存されます。</li>
                    <li>重複コメントを防ぐために固有のブラウザ識別子（Client ID）を使用します - 個人のIDにはリンクされません。</li>
                    <li>コメントをダブルクリックすると削除できます。</li>
                </ul>

                <h3>5. お客様の権利</h3>
                <ul>
                    <li>ブラウザの設定からCookieを無効にすることができます。</li>
                    <li>いつでもデータの削除を要求できます。</li>
                    <li><a href="https://www.google.com/settings/ads" target="_blank">Google広告設定</a>からパーソナライズされた広告をオプトアウトできます。</li>
                </ul>

                <div class="highlight-box">
                    <p><strong><svg class="icon modal-inline-icon is-alert" aria-hidden="true" focusable="false"><use href="#i-alert"></use></svg> 重要な注意:</strong> Google AnalyticsやInternet Archiveなどの必要なサービスを除き、お客様の個人データを第三者に販売または共有することはありません。</p>
                </div>

                <h3>6. お問い合わせ</h3>
                <p>プライバシーポリシーについてご質問がある場合は、メールでお問い合わせください。</p>
            `;
        }

        this.show(I18n.t('privacyPolicy'), content);
    },

    showTerms() {
        const lang = I18n.language;
        let content = '';

        if (lang === 'ar') {
            content = `
                <h3><svg class="icon modal-inline-icon" aria-hidden="true" focusable="false"><use href="#i-doc"></use></svg> شروط الاستخدام</h3>
                <p><strong>تاريخ السريان:</strong> 16 يناير 2026</p>

                <h3>1. قبول الشروط</h3>
                <p>باستخدامك لموقع darnafull (منزلنا الممتلئ)، فإنك توافق على الالتزام بشروط الاستخدام هذه. إذا كنت لا توافق على هذه الشروط، يرجى عدم استخدام الموقع.</p>

                <h3>2. استخدام الموقع</h3>
                <ul>
                    <li>يجب استخدام الموقع بطريقة مسؤولة ووفقاً للقوانين المعمول بها.</li>
                    <li>يجب استخدام الموقع للأغراض القانونية فقط.</li>
                    <li>يُمنع نشر محتوى مسيء أو غير لائق أو ينتهك حقوق الآخرين.</li>
                </ul>

                <h3>3. المحتوى والملكية الفكرية</h3>
                <ul>
                    <li>جميع مقاطع الفيديو المعروضة مملوكة لأصحابها الأصليين وتُعرض كملفات مباشرة من Internet Archive.</li>
                    <li>نحن لا نستضيف أي محتوى فيديو على خوادمنا.</li>
                    <li>إذا كنت تعتقد أن محتوى ما ينتهك حقوق الطبع والنشر، يرجى التواصل معنا فوراً.</li>
                </ul>

                <h3>4. التعليقات والسلوك</h3>
                <ul>
                    <li>يجب أن تكون التعليقات محترمة وخالية من الإساءة.</li>
                    <li>نحتفظ بالحق في حذف أي تعليق غير لائق دون إشعار مسبق.</li>
                    <li>يُمنع الرسائل غير المرغوب فيها (Spam) والترويج التجاري.</li>
                </ul>

                <h3>5. Internet Archive</h3>
                <p>تُستضاف ملفات الفيديو على <a href="https://archive.org/about/terms.php" target="_blank">Internet Archive</a> وتخضع لشروطه.</p>

                <h3>6. إخلاء المسؤولية</h3>
                <ul>
                    <li>يتم توفير الموقع "كما هو" دون أي ضمانات.</li>
                    <li>لا نتحمل مسؤولية أي أضرار قد تنتج عن استخدام الموقع.</li>
                    <li>قد تحتوي الإعلانات على محتوى من أطراف ثالثة - نحن لسنا مسؤولين عن محتواها.</li>
                </ul>

                <h3>7. التغييرات على الشروط</h3>
                <p>نحتفظ بالحق في تعديل شروط الاستخدام في أي وقت. سيتم نشر التغييرات على هذه الصفحة.</p>

                <div class="highlight-box">
                    <p><strong><svg class="icon modal-inline-icon is-alert" aria-hidden="true" focusable="false"><use href="#i-alert"></use></svg> ملاحظة:</strong> استمرارك في استخدام الموقع بعد التغييرات يعني موافقتك على الشروط المعدلة.</p>
                </div>

                <h3>8. الاتصال</h3>
                <p>للأسئلة حول شروط الاستخدام، يرجى التواصل معنا عبر البريد الإلكتروني.</p>
            `;
        } else if (lang === 'en') {
            content = `
                <h3><svg class="icon modal-inline-icon" aria-hidden="true" focusable="false"><use href="#i-doc"></use></svg> Terms of Service</h3>
                <p><strong>Effective Date:</strong> January 16, 2026</p>

                <h3>1. Acceptance of Terms</h3>
                <p>By using darnafull (Our Full Home), you agree to comply with these Terms of Service. If you do not agree with these terms, please do not use the site.</p>

                <h3>2. Use of the Site</h3>
                <ul>
                    <li>The site must be used responsibly and in accordance with applicable laws.</li>
                    <li>The site must be used for lawful purposes only.</li>
                    <li>Posting offensive, inappropriate content or content that violates others' rights is prohibited.</li>
                </ul>

                <h3>3. Content & Intellectual Property</h3>
                <ul>
                    <li>All videos displayed are owned by their original owners and play as direct files from the Internet Archive.</li>
                    <li>We do not host any video content on our servers.</li>
                    <li>If you believe content infringes copyright, please contact us immediately.</li>
                </ul>

                <h3>4. Comments & Conduct</h3>
                <ul>
                    <li>Comments must be respectful and free from abuse.</li>
                    <li>We reserve the right to delete any inappropriate comment without prior notice.</li>
                    <li>Spam and commercial promotion are prohibited.</li>
                </ul>

                <h3>5. Internet Archive</h3>
                <p>Video files are hosted on the <a href="https://archive.org/about/terms.php" target="_blank">Internet Archive</a> under its terms.</p>

                <h3>6. Disclaimer</h3>
                <ul>
                    <li>The site is provided "as is" without any warranties.</li>
                    <li>We are not responsible for any damages that may result from using the site.</li>
                    <li>Ads may contain third-party content - we are not responsible for their content.</li>
                </ul>

                <h3>7. Changes to Terms</h3>
                <p>We reserve the right to modify the Terms of Service at any time. Changes will be posted on this page.</p>

                <div class="highlight-box">
                    <p><strong><svg class="icon modal-inline-icon is-alert" aria-hidden="true" focusable="false"><use href="#i-alert"></use></svg> Note:</strong> Your continued use of the site after changes means you agree to the modified terms.</p>
                </div>

                <h3>8. Contact</h3>
                <p>For questions about the Terms of Service, please contact us via email.</p>
            `;
        } else if (lang === 'fr') {
            content = `
                <h3><svg class="icon modal-inline-icon" aria-hidden="true" focusable="false"><use href="#i-doc"></use></svg> Conditions d'Utilisation</h3>
                <p><strong>Date d'entrée en vigueur:</strong> 16 janvier 2026</p>

                <h3>1. Acceptation des Conditions</h3>
                <p>En utilisant darnafull (Notre Maison Pleine), vous acceptez de vous conformer à ces Conditions d'Utilisation. Si vous n'êtes pas d'accord avec ces conditions, veuillez ne pas utiliser le site.</p>

                <h3>2. Utilisation du Site</h3>
                <ul>
                    <li>Le site doit être utilisé de manière responsable et conformément aux lois applicables.</li>
                    <li>Le site doit être utilisé à des fins légales uniquement.</li>
                    <li>La publication de contenu offensant, inapproprié ou qui viole les droits d'autrui est interdite.</li>
                </ul>

                <h3>3. Contenu et Propriété Intellectuelle</h3>
                <ul>
                    <li>Toutes les vidéos affichées appartiennent à leurs propriétaires d'origine et sont lues en fichiers directs depuis Internet Archive.</li>
                    <li>Nous n'hébergeons aucun contenu vidéo sur nos serveurs.</li>
                    <li>Si vous pensez qu'un contenu enfreint les droits d'auteur, veuillez nous contacter immédiatement.</li>
                </ul>

                <h3>4. Commentaires et Conduite</h3>
                <ul>
                    <li>Les commentaires doivent être respectueux et exempts d'abus.</li>
                    <li>Nous nous réservons le droit de supprimer tout commentaire inapproprié sans préavis.</li>
                    <li>Le spam et la promotion commerciale sont interdits.</li>
                </ul>

                <h3>5. Internet Archive</h3>
                <p>Les fichiers vidéo sont hébergés sur <a href="https://archive.org/about/terms.php" target="_blank">Internet Archive</a> selon ses conditions.</p>

                <h3>6. Clause de Non-Responsabilité</h3>
                <ul>
                    <li>Le site est fourni "tel quel" sans aucune garantie.</li>
                    <li>Nous ne sommes pas responsables des dommages pouvant résulter de l'utilisation du site.</li>
                    <li>Les publicités peuvent contenir du contenu de tiers - nous ne sommes pas responsables de leur contenu.</li>
                </ul>

                <h3>7. Modifications des Conditions</h3>
                <p>Nous nous réservons le droit de modifier les Conditions d'Utilisation à tout moment. Les modifications seront publiées sur cette page.</p>

                <div class="highlight-box">
                    <p><strong><svg class="icon modal-inline-icon is-alert" aria-hidden="true" focusable="false"><use href="#i-alert"></use></svg> Note:</strong> Votre utilisation continue du site après les modifications signifie que vous acceptez les conditions modifiées.</p>
                </div>

                <h3>8. Contact</h3>
                <p>Pour des questions sur les Conditions d'Utilisation, veuillez nous contacter par email.</p>
            `;
        } else {
            content = `
                <h3><svg class="icon modal-inline-icon" aria-hidden="true" focusable="false"><use href="#i-doc"></use></svg> 利用規約</h3>
                <p><strong>発効日:</strong> 2026年1月16日</p>

                <h3>1. 規約の承認</h3>
                <p>darnafull（私たちの満ちた家）を使用することにより、本利用規約に従うことに同意したものとみなされます。これらの規約に同意しない場合は、サイトを使用しないでください。</p>

                <h3>2. サイトの使用</h3>
                <ul>
                    <li>サイトは責任を持って、適用法に従って使用する必要があります。</li>
                    <li>サイトは合法的な目的でのみ使用する必要があります。</li>
                    <li>攻撃的、不適切なコンテンツ、または他者の権利を侵害するコンテンツの投稿は禁止されています。</li>
                </ul>

                <h3>3. コンテンツと知的財産</h3>
                <ul>
                    <li>表示されるすべての動画は元の所有者に帰属し、Internet Archiveの直接ファイルとして再生されます。</li>
                    <li>当社のサーバーに動画コンテンツをホストしていません。</li>
                    <li>コンテンツが著作権を侵害していると思われる場合は、直ちにご連絡ください。</li>
                </ul>

                <h3>4. コメントと行動</h3>
                <ul>
                    <li>コメントは敬意を持ち、虐待のないものでなければなりません。</li>
                    <li>不適切なコメントは事前の通知なしに削除する権利を留保します。</li>
                    <li>スパムおよび商業的宣伝は禁止されています。</li>
                </ul>

                <h3>5. Internet Archive</h3>
                <p>動画ファイルは<a href="https://archive.org/about/terms.php" target="_blank">Internet Archive</a>にホストされ、その規約が適用されます。</p>

                <h3>6. 免責事項</h3>
                <ul>
                    <li>サイトは「現状のまま」保証なしで提供されます。</li>
                    <li>サイトの使用から生じる損害について責任を負いません。</li>
                    <li>広告には第三者のコンテンツが含まれる場合があります - そのコンテンツについて責任を負いません。</li>
                </ul>

                <h3>7. 規約の変更</h3>
                <p>いつでも利用規約を変更する権利を留保します。変更はこのページに掲載されます。</p>

                <div class="highlight-box">
                    <p><strong><svg class="icon modal-inline-icon is-alert" aria-hidden="true" focusable="false"><use href="#i-alert"></use></svg> 注意:</strong> 変更後もサイトを継続して使用すると、変更された規約に同意したものとみなされます。</p>
                </div>

                <h3>8. お問い合わせ</h3>
                <p>利用規約に関するご質問は、メールでお問い合わせください。</p>
            `;
        }

        this.show(I18n.t('termsOfService'), content);
    }
};
