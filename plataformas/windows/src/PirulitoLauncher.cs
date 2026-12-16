using System;
using System.Diagnostics;
using System.IO;
using System.Net;
using System.Reflection;
using System.Windows.Forms;

[assembly: AssemblyTitle("Pirulito - Condominio Carpe Diem")]
[assembly: AssemblyDescription("Launcher oficial do jogo Pirulito - Condominio Carpe Diem")]
[assembly: AssemblyProduct("Pirulito - Condominio Carpe Diem")]
[assembly: AssemblyVersion("1.0.0.0")]
[assembly: AssemblyFileVersion("1.0.0.0")]

namespace PirulitoLauncher
{
    internal static class Program
    {
        private const string GameUrl = "http://169.58.178.228:8080/";
        private const int ConnectTimeoutMs = 3000;

        [STAThread]
        private static void Main()
        {
            Application.EnableVisualStyles();
            Application.SetCompatibleTextRenderingDefault(false);

            while (!IsServerReachable(GameUrl))
            {
                DialogResult res = MessageBox.Show(
                    "Nao foi possivel conectar ao servidor do jogo Pirulito.\n\n" +
                    "Verifique sua conexao com a internet e tente novamente.\n\n" +
                    "Servidor: " + GameUrl,
                    "Pirulito - Condominio Carpe Diem",
                    MessageBoxButtons.RetryCancel,
                    MessageBoxIcon.Warning
                );

                if (res != DialogResult.Retry)
                {
                    return;
                }
            }

            LaunchGameWindow(GameUrl);
        }

        private static bool IsServerReachable(string url)
        {
            try
            {
                HttpWebRequest req = (HttpWebRequest)WebRequest.Create(url);
                req.Method = "GET";
                req.Timeout = ConnectTimeoutMs;
                req.ReadWriteTimeout = ConnectTimeoutMs;
                req.AllowAutoRedirect = true;
                req.UserAgent = "PirulitoWindowsLauncher/1.0";

                using (HttpWebResponse resp = (HttpWebResponse)req.GetResponse())
                {
                    int code = (int)resp.StatusCode;
                    return code >= 200 && code < 400;
                }
            }
            catch
            {
                return false;
            }
        }

        private static void LaunchGameWindow(string url)
        {
            string browserPath = FindChromiumBrowser();
            if (!string.IsNullOrEmpty(browserPath))
            {
                string profileDir = Path.Combine(
                    Environment.GetFolderPath(Environment.SpecialFolder.LocalApplicationData),
                    "PirulitoGame",
                    "Profile"
                );
                Directory.CreateDirectory(profileDir);

                string args = string.Format(
                    "--app=\"{0}\" --user-data-dir=\"{1}\" --window-size=1280,760 --start-maximized --autoplay-policy=no-user-gesture-required --disable-features=TranslateUI",
                    url,
                    profileDir
                );

                ProcessStartInfo psi = new ProcessStartInfo
                {
                    FileName = browserPath,
                    Arguments = args,
                    UseShellExecute = false
                };
                Process.Start(psi);
                return;
            }

            Process.Start(new ProcessStartInfo
            {
                FileName = url,
                UseShellExecute = true
            });
        }

        private static string FindChromiumBrowser()
        {
            string localApp = Environment.GetFolderPath(Environment.SpecialFolder.LocalApplicationData);
            string progFiles = Environment.GetFolderPath(Environment.SpecialFolder.ProgramFiles);
            string progFilesX86 = Environment.GetFolderPath(Environment.SpecialFolder.ProgramFilesX86);

            string[] candidates = new[]
            {
                Path.Combine(progFilesX86, "Microsoft", "Edge", "Application", "msedge.exe"),
                Path.Combine(progFiles, "Microsoft", "Edge", "Application", "msedge.exe"),
                Path.Combine(progFiles, "Google", "Chrome", "Application", "chrome.exe"),
                Path.Combine(progFilesX86, "Google", "Chrome", "Application", "chrome.exe"),
                Path.Combine(localApp, "Google", "Chrome", "Application", "chrome.exe"),
                Path.Combine(progFiles, "BraveSoftware", "Brave-Browser", "Application", "brave.exe"),
                Path.Combine(localApp, "BraveSoftware", "Brave-Browser", "Application", "brave.exe")
            };

            foreach (string path in candidates)
            {
                if (!string.IsNullOrEmpty(path) && File.Exists(path))
                {
                    return path;
                }
            }
            return null;
        }
    }
}
