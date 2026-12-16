using System;
using System.Diagnostics;
using System.Drawing;
using System.IO;
using System.Reflection;
using System.Windows.Forms;
using Microsoft.Win32;

[assembly: AssemblyTitle("Instalador - Pirulito Condomínio Carpe Diem")]
[assembly: AssemblyDescription("Instalador oficial do jogo Pirulito - Condomínio Carpe Diem (Desenvolvido por Nillnex)")]
[assembly: AssemblyCompany("Nillnex")]
[assembly: AssemblyProduct("Pirulito - Condomínio Carpe Diem")]
[assembly: AssemblyCopyright("© Nillnex")]
[assembly: AssemblyVersion("1.0.0.0")]
[assembly: AssemblyFileVersion("1.0.0.0")]

namespace PirulitoSetup
{
    internal static class Program
    {
        [STAThread]
        private static void Main(string[] args)
        {
            Application.EnableVisualStyles();
            Application.SetCompatibleTextRenderingDefault(false);

            bool uninstallMode = false;
            foreach (string arg in args)
            {
                if (string.Equals(arg, "--uninstall", StringComparison.OrdinalIgnoreCase) ||
                    string.Equals(arg, "/uninstall", StringComparison.OrdinalIgnoreCase))
                {
                    uninstallMode = true;
                }
            }

            Application.Run(new SetupForm(uninstallMode));
        }
    }

    internal sealed class SetupForm : Form
    {
        private const string InstallDir = @"C:\pirulito";
        private const string ExeName = "Pirulito.exe";
        private const string IconName = "pirulito.ico";
        private const string UninstallerName = "Desinstalar-Pirulito.exe";
        private const string UninstallRegPath = @"Software\Microsoft\Windows\CurrentVersion\Uninstall\PirulitoGame";
        private const string AppDisplayName = "Pirulito - Condomínio Carpe Diem";
        private const string PublisherName = "Nillnex";

        private readonly bool _startedFromUninstall;
        private Panel _contentPanel;
        private CheckBox _chkDesktop;
        private CheckBox _chkStartMenu;
        private CheckBox _chkLaunchAfter;
        private ProgressBar _progressBar;
        private Label _lblStatus;
        private Button _btnPrimary;
        private Button _btnSecondary;
        private Button _btnUninstall;
        private Button _btnClose;
        private Panel _statusBanner;
        private Label _lblBannerText;

        public SetupForm(bool uninstallMode)
        {
            _startedFromUninstall = uninstallMode;
            InitializeUi();
            RefreshInstallState();
        }

        private bool IsInstalled()
        {
            return File.Exists(Path.Combine(InstallDir, ExeName));
        }

        private Icon LoadEmbeddedIcon()
        {
            try
            {
                using (Stream st = Assembly.GetExecutingAssembly().GetManifestResourceStream(IconName))
                {
                    if (st != null)
                    {
                        return new Icon(st);
                    }
                }
            }
            catch
            {
            }
            return SystemIcons.Application;
        }

        private void InitializeUi()
        {
            Text = "Setup — " + AppDisplayName + " (Nillnex)";
            ClientSize = new Size(580, 490);
            FormBorderStyle = FormBorderStyle.FixedDialog;
            MaximizeBox = false;
            StartPosition = FormStartPosition.CenterScreen;
            BackColor = Color.FromArgb(245, 247, 251);
            Font = new Font("Segoe UI", 9.5f, FontStyle.Regular);

            Icon appIcon = LoadEmbeddedIcon();
            Icon = appIcon;

            // Cabeçalho visual
            Panel header = new Panel
            {
                Dock = DockStyle.Top,
                Height = 104,
                BackColor = Color.FromArgb(15, 39, 71)
            };

            PictureBox picIcon = new PictureBox
            {
                Location = new Point(22, 20),
                Size = new Size(64, 64),
                SizeMode = PictureBoxSizeMode.StretchImage,
                BackColor = Color.Transparent,
                Image = appIcon.ToBitmap()
            };

            Label lblTitle = new Label
            {
                Text = "Pirulito — Condomínio Carpe Diem",
                ForeColor = Color.White,
                Font = new Font("Segoe UI", 15f, FontStyle.Bold),
                AutoSize = true,
                Location = new Point(102, 20)
            };

            Label lblSub = new Label
            {
                Text = "Instalador Oficial para Windows  •  Pasta: " + InstallDir + "\\",
                ForeColor = Color.FromArgb(186, 214, 247),
                Font = new Font("Segoe UI", 9.5f, FontStyle.Regular),
                AutoSize = true,
                Location = new Point(104, 52)
            };

            Label lblBadge = new Label
            {
                Text = "  Desenvolvido por Nillnex  ",
                ForeColor = Color.FromArgb(25, 35, 50),
                BackColor = Color.FromArgb(250, 204, 21),
                Font = new Font("Segoe UI", 8.5f, FontStyle.Bold),
                AutoSize = true,
                Padding = new Padding(4, 2, 4, 2),
                Location = new Point(104, 74)
            };

            header.Controls.Add(picIcon);
            header.Controls.Add(lblTitle);
            header.Controls.Add(lblSub);
            header.Controls.Add(lblBadge);
            Controls.Add(header);

            // Painel principal
            _contentPanel = new Panel
            {
                Location = new Point(20, 118),
                Size = new Size(540, 305),
                BackColor = Color.Transparent
            };
            Controls.Add(_contentPanel);

            // Cartão explicativo sobre o jogo
            Panel aboutCard = new Panel
            {
                Location = new Point(0, 0),
                Size = new Size(540, 142),
                BackColor = Color.White,
                BorderStyle = BorderStyle.FixedSingle
            };

            Label lblAboutTitle = new Label
            {
                Text = "Sobre o Jogo",
                ForeColor = Color.FromArgb(15, 39, 71),
                Font = new Font("Segoe UI", 10.5f, FontStyle.Bold),
                AutoSize = true,
                Location = new Point(14, 10)
            };

            Label lblAboutText = new Label
            {
                Text =
                    "Pirulito — Condomínio Carpe Diem é um jogo arcade 2D divertido e cheio de humor, " +
                    "ambientado nas ruas, casas, rio e segredos do condomínio! Colete lixeiras, enfrente " +
                    "capivaras, ladrões e chefões, interaja com os moradores e desbloqueie itens especiais.\n\n" +
                    "Criação e desenvolvimento: Nillnex  •  Abre sempre atualizado na versão mais recente.",
                ForeColor = Color.FromArgb(55, 65, 81),
                Font = new Font("Segoe UI", 9.2f, FontStyle.Regular),
                Location = new Point(14, 35),
                Size = new Size(510, 98)
            };

            aboutCard.Controls.Add(lblAboutTitle);
            aboutCard.Controls.Add(lblAboutText);
            _contentPanel.Controls.Add(aboutCard);

            // Banner de status (quando já instalado ou pronto para instalar)
            _statusBanner = new Panel
            {
                Location = new Point(0, 152),
                Size = new Size(540, 36),
                BackColor = Color.FromArgb(224, 242, 254),
                BorderStyle = BorderStyle.FixedSingle
            };

            _lblBannerText = new Label
            {
                Dock = DockStyle.Fill,
                TextAlign = ContentAlignment.MiddleLeft,
                Padding = new Padding(10, 0, 10, 0),
                Font = new Font("Segoe UI", 9.2f, FontStyle.Bold),
                ForeColor = Color.FromArgb(12, 74, 110)
            };
            _statusBanner.Controls.Add(_lblBannerText);
            _contentPanel.Controls.Add(_statusBanner);

            // Opções de instalação
            _chkDesktop = new CheckBox
            {
                Text = "Criar atalho na Área de Trabalho",
                Checked = true,
                AutoSize = true,
                Location = new Point(6, 198)
            };

            _chkStartMenu = new CheckBox
            {
                Text = "Criar atalho no Menu Iniciar",
                Checked = true,
                AutoSize = true,
                Location = new Point(260, 198)
            };

            _chkLaunchAfter = new CheckBox
            {
                Text = "Abrir o jogo automaticamente ao concluir a instalação",
                Checked = true,
                AutoSize = true,
                Location = new Point(6, 224)
            };

            _contentPanel.Controls.Add(_chkDesktop);
            _contentPanel.Controls.Add(_chkStartMenu);
            _contentPanel.Controls.Add(_chkLaunchAfter);

            // Progresso e status
            _progressBar = new ProgressBar
            {
                Location = new Point(0, 254),
                Size = new Size(540, 18),
                Minimum = 0,
                Maximum = 100,
                Value = 0
            };

            _lblStatus = new Label
            {
                Text = "Pronto para instalar em " + InstallDir + "\\",
                ForeColor = Color.FromArgb(75, 85, 99),
                Font = new Font("Segoe UI", 8.8f, FontStyle.Regular),
                Location = new Point(0, 278),
                Size = new Size(540, 22)
            };

            _contentPanel.Controls.Add(_progressBar);
            _contentPanel.Controls.Add(_lblStatus);

            // Rodapé de botões
            Panel footer = new Panel
            {
                Dock = DockStyle.Bottom,
                Height = 58,
                BackColor = Color.FromArgb(232, 237, 245)
            };

            _btnPrimary = new Button
            {
                Size = new Size(168, 34),
                Location = new Point(20, 12),
                FlatStyle = FlatStyle.Flat,
                BackColor = Color.FromArgb(22, 163, 74),
                ForeColor = Color.White,
                Font = new Font("Segoe UI", 9.5f, FontStyle.Bold),
                Cursor = Cursors.Hand
            };
            _btnPrimary.FlatAppearance.BorderSize = 0;

            _btnSecondary = new Button
            {
                Size = new Size(140, 34),
                Location = new Point(196, 12),
                FlatStyle = FlatStyle.Flat,
                BackColor = Color.FromArgb(37, 99, 235),
                ForeColor = Color.White,
                Font = new Font("Segoe UI", 9.2f, FontStyle.Bold),
                Cursor = Cursors.Hand
            };
            _btnSecondary.FlatAppearance.BorderSize = 0;

            _btnUninstall = new Button
            {
                Text = "Remover Jogo",
                Size = new Size(124, 34),
                Location = new Point(344, 12),
                FlatStyle = FlatStyle.Flat,
                BackColor = Color.FromArgb(220, 38, 38),
                ForeColor = Color.White,
                Font = new Font("Segoe UI", 9.2f, FontStyle.Bold),
                Cursor = Cursors.Hand
            };
            _btnUninstall.FlatAppearance.BorderSize = 0;

            _btnClose = new Button
            {
                Text = "Fechar",
                Size = new Size(84, 34),
                Location = new Point(476, 12),
                FlatStyle = FlatStyle.Flat,
                BackColor = Color.White,
                ForeColor = Color.FromArgb(55, 65, 81),
                Font = new Font("Segoe UI", 9.2f, FontStyle.Regular),
                Cursor = Cursors.Hand
            };
            _btnClose.FlatAppearance.BorderColor = Color.FromArgb(203, 213, 225);

            _btnPrimary.Click += OnPrimaryClick;
            _btnSecondary.Click += OnSecondaryClick;
            _btnUninstall.Click += OnUninstallClick;
            _btnClose.Click += delegate { Close(); };

            footer.Controls.Add(_btnPrimary);
            footer.Controls.Add(_btnSecondary);
            footer.Controls.Add(_btnUninstall);
            footer.Controls.Add(_btnClose);
            Controls.Add(footer);
        }

        private void RefreshInstallState()
        {
            bool installed = IsInstalled();
            _progressBar.Value = 0;

            if (installed)
            {
                _statusBanner.BackColor = Color.FromArgb(254, 243, 199);
                _lblBannerText.ForeColor = Color.FromArgb(146, 64, 14);
                _lblBannerText.Text = _startedFromUninstall
                    ? "Modo de remoção: confirme em 'Remover Jogo' para desinstalar de " + InstallDir + "\\"
                    : "O jogo Pirulito já está instalado em " + InstallDir + "\\ — escolha uma ação abaixo:";

                _btnPrimary.Text = "Abrir Jogo";
                _btnPrimary.BackColor = Color.FromArgb(22, 163, 74);
                _btnPrimary.Visible = true;

                _btnSecondary.Text = "Reinstalar / Atualizar";
                _btnSecondary.Visible = true;

                _btnUninstall.Visible = true;
                _lblStatus.Text = "Instalação detectada em " + Path.Combine(InstallDir, ExeName);
            }
            else
            {
                _statusBanner.BackColor = Color.FromArgb(224, 242, 254);
                _lblBannerText.ForeColor = Color.FromArgb(12, 74, 110);
                _lblBannerText.Text = "Destino da instalação: " + InstallDir + "\\  (rápido e leve)";

                _btnPrimary.Text = "Instalar Agora";
                _btnPrimary.BackColor = Color.FromArgb(22, 163, 74);
                _btnPrimary.Visible = true;

                _btnSecondary.Visible = false;
                _btnUninstall.Visible = false;
                _lblStatus.Text = "Clique em 'Instalar Agora' para instalar o Pirulito no seu Windows.";
            }
        }

        private void OnPrimaryClick(object sender, EventArgs e)
        {
            if (IsInstalled())
            {
                LaunchInstalledGame();
                Close();
            }
            else
            {
                PerformInstall(false);
            }
        }

        private void OnSecondaryClick(object sender, EventArgs e)
        {
            PerformInstall(true);
        }

        private void OnUninstallClick(object sender, EventArgs e)
        {
            DialogResult confirm = MessageBox.Show(
                "Deseja realmente remover o jogo Pirulito — Condomínio Carpe Diem?\n\n" +
                "Isso excluirá a pasta " + InstallDir + "\\ e todos os atalhos criados.",
                "Confirmar Remoção — Nillnex",
                MessageBoxButtons.YesNo,
                MessageBoxIcon.Question
            );

            if (confirm != DialogResult.Yes)
            {
                return;
            }

            PerformUninstall();
        }

        private void SetButtonsEnabled(bool enabled)
        {
            _btnPrimary.Enabled = enabled;
            _btnSecondary.Enabled = enabled;
            _btnUninstall.Enabled = enabled;
            _btnClose.Enabled = enabled;
        }

        private void PerformInstall(bool isReinstall)
        {
            SetButtonsEnabled(false);
            try
            {
                UpdateProgress(15, "Criando pasta " + InstallDir + "\\...");
                Directory.CreateDirectory(InstallDir);

                UpdateProgress(40, "Extraindo Pirulito.exe e ícone oficial...");
                string targetExe = Path.Combine(InstallDir, ExeName);
                string targetIcon = Path.Combine(InstallDir, IconName);
                ExtractResource(ExeName, targetExe);
                ExtractResource(IconName, targetIcon);

                UpdateProgress(65, "Configurando desinstalador em " + InstallDir + "\\...");
                string currentSetup = Assembly.GetExecutingAssembly().Location;
                string targetUninstaller = Path.Combine(InstallDir, UninstallerName);
                if (!string.Equals(Path.GetFullPath(currentSetup), Path.GetFullPath(targetUninstaller), StringComparison.OrdinalIgnoreCase))
                {
                    File.Copy(currentSetup, targetUninstaller, true);
                }

                UpdateProgress(80, "Criando atalhos selecionados...");
                if (_chkDesktop.Checked)
                {
                    string desktopLnk = Path.Combine(
                        Environment.GetFolderPath(Environment.SpecialFolder.DesktopDirectory),
                        "Pirulito.lnk"
                    );
                    CreateShortcut(desktopLnk, targetExe, InstallDir, targetIcon, AppDisplayName + " (" + PublisherName + ")");
                }

                if (_chkStartMenu.Checked)
                {
                    string startFolder = Path.Combine(
                        Environment.GetFolderPath(Environment.SpecialFolder.Programs),
                        "Pirulito"
                    );
                    Directory.CreateDirectory(startFolder);
                    CreateShortcut(
                        Path.Combine(startFolder, "Pirulito.lnk"),
                        targetExe,
                        InstallDir,
                        targetIcon,
                        AppDisplayName + " (" + PublisherName + ")"
                    );
                    CreateShortcut(
                        Path.Combine(startFolder, "Desinstalar Pirulito.lnk"),
                        targetUninstaller,
                        InstallDir,
                        targetIcon,
                        "Remover " + AppDisplayName,
                        "--uninstall"
                    );
                }

                UpdateProgress(92, "Registrando em Aplicativos Instalados do Windows...");
                RegisterUninstallEntry(targetExe, targetIcon, targetUninstaller);

                UpdateProgress(100, isReinstall
                    ? "Pirulito atualizado com sucesso em " + InstallDir + "\\!"
                    : "Pirulito instalado com sucesso em " + InstallDir + "\\!");

                MessageBox.Show(
                    (isReinstall ? "Reinstalação concluída com sucesso!\n\n" : "Instalação concluída com sucesso!\n\n") +
                    "Pasta: " + InstallDir + "\\\n" +
                    "Desenvolvido por: " + PublisherName,
                    AppDisplayName,
                    MessageBoxButtons.OK,
                    MessageBoxIcon.Information
                );

                if (_chkLaunchAfter.Checked)
                {
                    LaunchInstalledGame();
                    Close();
                    return;
                }

                RefreshInstallState();
            }
            catch (Exception ex)
            {
                MessageBox.Show(
                    "Ocorreu um erro durante a instalação:\n\n" + ex.Message,
                    "Erro no Instalador — Nillnex",
                    MessageBoxButtons.OK,
                    MessageBoxIcon.Error
                );
            }
            finally
            {
                SetButtonsEnabled(true);
            }
        }

        private void PerformUninstall()
        {
            SetButtonsEnabled(false);
            try
            {
                UpdateProgress(25, "Removendo atalhos da Área de Trabalho e Menu Iniciar...");
                TryDeleteFile(Path.Combine(
                    Environment.GetFolderPath(Environment.SpecialFolder.DesktopDirectory),
                    "Pirulito.lnk"
                ));

                string startFolder = Path.Combine(
                    Environment.GetFolderPath(Environment.SpecialFolder.Programs),
                    "Pirulito"
                );
                if (Directory.Exists(startFolder))
                {
                    Directory.Delete(startFolder, true);
                }

                UpdateProgress(55, "Removendo registro em Aplicativos Instalados...");
                using (RegistryKey hkcu = Registry.CurrentUser)
                {
                    hkcu.DeleteSubKeyTree(UninstallRegPath, false);
                }

                UpdateProgress(85, "Removendo arquivos em " + InstallDir + "\\...");
                string currentExe = Path.GetFullPath(Assembly.GetExecutingAssembly().Location);
                bool runningFromInstallDir = currentExe.StartsWith(
                    Path.GetFullPath(InstallDir) + Path.DirectorySeparatorChar,
                    StringComparison.OrdinalIgnoreCase
                );

                if (runningFromInstallDir)
                {
                    TryDeleteFile(Path.Combine(InstallDir, ExeName));
                    TryDeleteFile(Path.Combine(InstallDir, IconName));

                    Process.Start(new ProcessStartInfo
                    {
                        FileName = "cmd.exe",
                        Arguments = "/c ping 127.0.0.1 -n 2 >nul & rmdir /s /q \"" + InstallDir + "\"",
                        CreateNoWindow = true,
                        UseShellExecute = false
                    });

                    UpdateProgress(100, "Pirulito removido com sucesso!");
                    MessageBox.Show(
                        "O jogo Pirulito — Condomínio Carpe Diem foi removido do seu computador.",
                        "Remoção Concluída — Nillnex",
                        MessageBoxButtons.OK,
                        MessageBoxIcon.Information
                    );
                    Close();
                    return;
                }

                if (Directory.Exists(InstallDir))
                {
                    Directory.Delete(InstallDir, true);
                }

                UpdateProgress(100, "Pirulito removido com sucesso de " + InstallDir + "\\!");
                MessageBox.Show(
                    "O jogo Pirulito — Condomínio Carpe Diem foi removido com sucesso.",
                    "Remoção Concluída — Nillnex",
                    MessageBoxButtons.OK,
                    MessageBoxIcon.Information
                );
                RefreshInstallState();
            }
            catch (Exception ex)
            {
                MessageBox.Show(
                    "Não foi possível concluir a remoção:\n\n" + ex.Message,
                    "Erro na Remoção — Nillnex",
                    MessageBoxButtons.OK,
                    MessageBoxIcon.Error
                );
            }
            finally
            {
                SetButtonsEnabled(true);
            }
        }

        private void UpdateProgress(int value, string text)
        {
            _progressBar.Value = Math.Max(0, Math.Min(100, value));
            _lblStatus.Text = text;
            Application.DoEvents();
        }

        private static void ExtractResource(string resourceName, string outputPath)
        {
            using (Stream st = Assembly.GetExecutingAssembly().GetManifestResourceStream(resourceName))
            {
                if (st == null)
                {
                    throw new FileNotFoundException("Recurso embutido não encontrado: " + resourceName);
                }
                using (FileStream fs = new FileStream(outputPath, FileMode.Create, FileAccess.Write))
                {
                    st.CopyTo(fs);
                }
            }
        }

        private static void CreateShortcut(
            string shortcutPath,
            string targetPath,
            string workingDir,
            string iconPath,
            string description,
            string arguments = ""
        )
        {
            Type shellType = Type.GetTypeFromProgID("WScript.Shell");
            object shell = Activator.CreateInstance(shellType);
            object shortcut = shellType.InvokeMember(
                "CreateShortcut",
                BindingFlags.InvokeMethod,
                null,
                shell,
                new object[] { shortcutPath }
            );
            Type scType = shortcut.GetType();
            scType.InvokeMember("TargetPath", BindingFlags.SetProperty, null, shortcut, new object[] { targetPath });
            scType.InvokeMember("WorkingDirectory", BindingFlags.SetProperty, null, shortcut, new object[] { workingDir });
            scType.InvokeMember("IconLocation", BindingFlags.SetProperty, null, shortcut, new object[] { iconPath + ",0" });
            scType.InvokeMember("Description", BindingFlags.SetProperty, null, shortcut, new object[] { description });
            if (!string.IsNullOrEmpty(arguments))
            {
                scType.InvokeMember("Arguments", BindingFlags.SetProperty, null, shortcut, new object[] { arguments });
            }
            scType.InvokeMember("Save", BindingFlags.InvokeMethod, null, shortcut, null);
        }

        private static void RegisterUninstallEntry(string exePath, string iconPath, string uninstallerPath)
        {
            using (RegistryKey key = Registry.CurrentUser.CreateSubKey(UninstallRegPath))
            {
                if (key == null) return;
                key.SetValue("DisplayName", AppDisplayName);
                key.SetValue("DisplayVersion", "1.0.0");
                key.SetValue("Publisher", PublisherName);
                key.SetValue("InstallLocation", InstallDir);
                key.SetValue("DisplayIcon", iconPath);
                key.SetValue("UninstallString", "\"" + uninstallerPath + "\" --uninstall");
                key.SetValue("NoModify", 1, RegistryValueKind.DWord);
                key.SetValue("NoRepair", 1, RegistryValueKind.DWord);
                key.SetValue("EstimatedSize", 500, RegistryValueKind.DWord);
            }
        }

        private static void TryDeleteFile(string path)
        {
            if (File.Exists(path))
            {
                File.Delete(path);
            }
        }

        private static void LaunchInstalledGame()
        {
            string exePath = Path.Combine(InstallDir, ExeName);
            if (File.Exists(exePath))
            {
                Process.Start(new ProcessStartInfo
                {
                    FileName = exePath,
                    WorkingDirectory = InstallDir,
                    UseShellExecute = true
                });
            }
        }
    }
}
