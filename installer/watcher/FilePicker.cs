using System;
using System.Collections.Generic;
using System.IO;
using System.Runtime.InteropServices;
using System.Text;
using System.Threading;
using System.Windows.Forms;

namespace AgyClaudeStyle.Watcher
{
    /// <summary>
    /// 纯编译原生只读文件/目录选择对话框（--pick-file / --pick-folder）
    /// 与系统原生 Shell 定位/打开子命令（--reveal-path / --open-path）。
    /// 使用 .NET WinForms STA 对话框与 Win32 SHOpenFolderAndSelectItems / ShellExecuteW，无外部脚本依赖。
    /// </summary>
    internal static class FilePicker
    {
        private const int SW_SHOWNORMAL = 1;

        private static readonly HashSet<string> BlockedOpenExts = new HashSet<string>(StringComparer.OrdinalIgnoreCase)
        {
            ".exe", ".com", ".bat", ".cmd", ".msi", ".msp", ".ps1", ".vbs", ".vbe",
            ".js", ".jse", ".wsf", ".wsh", ".scr", ".pif", ".cpl", ".hta", ".reg",
            ".lnk", ".sh", ".command", ".app",
        };

        [DllImport("ole32.dll", ExactSpelling = true)]
        private static extern int OleInitialize(IntPtr pvReserved);

        [DllImport("ole32.dll", ExactSpelling = true)]
        private static extern void OleUninitialize();

        [DllImport("shell32.dll", CharSet = CharSet.Unicode, ExactSpelling = true)]
        private static extern int SHParseDisplayName(
            [MarshalAs(UnmanagedType.LPWStr)] string pszName,
            IntPtr pbc,
            out IntPtr ppidl,
            uint sfgaoIn,
            out uint psfgaoOut);

        [DllImport("shell32.dll", ExactSpelling = true)]
        private static extern int SHOpenFolderAndSelectItems(
            IntPtr pidlFolder,
            uint cidl,
            IntPtr apidl,
            uint dwFlags);

        [DllImport("shell32.dll", CharSet = CharSet.Unicode, ExactSpelling = true)]
        private static extern IntPtr ShellExecuteW(
            IntPtr hwnd,
            [MarshalAs(UnmanagedType.LPWStr)] string lpOperation,
            [MarshalAs(UnmanagedType.LPWStr)] string lpFile,
            [MarshalAs(UnmanagedType.LPWStr)] string lpParameters,
            [MarshalAs(UnmanagedType.LPWStr)] string lpDirectory,
            int nShowCmd);

        private const string DefaultMediaFilter =
            "Wallpapers (*.jpg;*.jpeg;*.png;*.webp;*.gif;*.avif;*.mp4;*.webm)|*.jpg;*.jpeg;*.png;*.webp;*.gif;*.avif;*.mp4;*.webm|" +
            "Images (*.jpg;*.jpeg;*.png;*.webp;*.gif;*.avif)|*.jpg;*.jpeg;*.png;*.webp;*.gif;*.avif|" +
            "Videos (*.mp4;*.webm)|*.mp4;*.webm";

        public static bool TryHandleCli(string[] args, out int exitCode)
        {
            exitCode = 0;
            if (args == null || args.Length == 0) return false;

            string mode = null;
            string title = null;
            string filter = null;
            string initialDir = null;
            string outFile = null;
            string shellTarget = null;
            bool shellTargetB64 = false;
            bool useBase64 = false;

            for (int i = 0; i < args.Length; i++)
            {
                string a = args[i];
                if (a == "--pick-file") mode = "file";
                else if (a == "--pick-folder") mode = "folder";
                else if (a == "--reveal-path" && i + 1 < args.Length) { mode = "reveal"; shellTarget = args[++i]; shellTargetB64 = false; }
                else if (a == "--reveal-path-b64" && i + 1 < args.Length) { mode = "reveal"; shellTarget = args[++i]; shellTargetB64 = true; }
                else if (a == "--open-path" && i + 1 < args.Length) { mode = "open"; shellTarget = args[++i]; shellTargetB64 = false; }
                else if (a == "--open-path-b64" && i + 1 < args.Length) { mode = "open"; shellTarget = args[++i]; shellTargetB64 = true; }
                else if (a == "--base64") useBase64 = true;
                else if (a == "--title" && i + 1 < args.Length) title = args[++i];
                else if (a == "--filter" && i + 1 < args.Length) filter = args[++i];
                else if (a == "--initial-dir" && i + 1 < args.Length) initialDir = args[++i];
                else if (a == "--out" && i + 1 < args.Length) outFile = args[++i];
            }

            if (string.IsNullOrEmpty(mode)) return false;

            if (mode == "reveal" || mode == "open")
            {
                exitCode = HandleNativeShellAction(mode, shellTarget, shellTargetB64);
                return true;
            }

            if (string.IsNullOrEmpty(title))
            {
                title = Environment.GetEnvironmentVariable("AG_PRISM_PICK_TITLE");
            }
            if (string.IsNullOrEmpty(initialDir))
            {
                initialDir = Environment.GetEnvironmentVariable("AG_PRISM_PICK_INIT_DIR");
            }

            try
            {
                string selected = RunInSta(mode, title, filter, initialDir);
                WriteSelection(selected, outFile, useBase64);
                exitCode = 0;
            }
            catch (Exception ex)
            {
                WriteStderr(ex.Message ?? "picker failed");
                exitCode = 1;
            }
            return true;
        }

        private static void WriteStderr(string message)
        {
            try
            {
                using (Stream stderr = Console.OpenStandardError())
                {
                    byte[] errBytes = new UTF8Encoding(false).GetBytes(message ?? "error");
                    stderr.Write(errBytes, 0, errBytes.Length);
                    stderr.Flush();
                }
            }
            catch { }
        }

        private static bool HasUnsafePathChars(string p)
        {
            if (string.IsNullOrWhiteSpace(p)) return true;
            for (int i = 0; i < p.Length; i++)
            {
                char c = p[i];
                if (c < 0x20 || c == 0x7f) return true;
            }
            string trimmed = p.Trim();
            if (trimmed.StartsWith("\\\\", StringComparison.Ordinal) || trimmed.StartsWith("//", StringComparison.Ordinal))
            {
                return true;
            }
            return false;
        }

        private static int HandleNativeShellAction(string mode, string rawTarget, bool isBase64)
        {
            try
            {
                string decoded = rawTarget ?? "";
                if (isBase64)
                {
                    byte[] rawBytes = Convert.FromBase64String(decoded.Trim());
                    decoded = new UTF8Encoding(false).GetString(rawBytes);
                }
                if (HasUnsafePathChars(decoded))
                {
                    WriteStderr("invalid_path");
                    return 2;
                }
                string fullPath = Path.GetFullPath(decoded.Trim());
                if (HasUnsafePathChars(fullPath))
                {
                    WriteStderr("invalid_path");
                    return 2;
                }

                bool isDir = Directory.Exists(fullPath);
                bool isFile = !isDir && File.Exists(fullPath);
                if (!isDir && !isFile)
                {
                    WriteStderr("path_not_found");
                    return 2;
                }

                if (mode == "open" && isFile)
                {
                    string ext = Path.GetExtension(fullPath) ?? "";
                    if (BlockedOpenExts.Contains(ext))
                    {
                        WriteStderr("blocked_executable_ext");
                        return 3;
                    }
                }

                Exception captured = null;
                bool ok = false;
                ThreadStart runner = delegate()
                {
                    int oleHr = OleInitialize(IntPtr.Zero);
                    bool oleOwned = (oleHr == 0 || oleHr == 1);
                    try
                    {
                        if (mode == "reveal" && isFile)
                        {
                            ok = RevealFileWithShellApi(fullPath);
                        }
                        else
                        {
                            ok = ShellOpenTarget(fullPath);
                        }
                    }
                    catch (Exception ex)
                    {
                        captured = ex;
                    }
                    finally
                    {
                        if (oleOwned)
                        {
                            try { OleUninitialize(); } catch { }
                        }
                    }
                };

                if (Thread.CurrentThread.GetApartmentState() == ApartmentState.STA)
                {
                    runner();
                }
                else
                {
                    Thread sta = new Thread(runner);
                    sta.SetApartmentState(ApartmentState.STA);
                    sta.Start();
                    sta.Join();
                }

                if (captured != null)
                {
                    WriteStderr(captured.Message ?? "shell_failed");
                    return 1;
                }
                if (!ok)
                {
                    WriteStderr("shell_failed");
                    return 1;
                }
                return 0;
            }
            catch (Exception ex)
            {
                WriteStderr(ex.Message ?? "shell_failed");
                return 1;
            }
        }

        private static bool RevealFileWithShellApi(string fullFilePath)
        {
            IntPtr pidl = IntPtr.Zero;
            try
            {
                uint sfgao;
                int hr = SHParseDisplayName(fullFilePath, IntPtr.Zero, out pidl, 0, out sfgao);
                if (hr == 0 && pidl != IntPtr.Zero)
                {
                    int selHr = SHOpenFolderAndSelectItems(pidl, 0, IntPtr.Zero, 0);
                    if (selHr >= 0) return true;
                }
            }
            finally
            {
                if (pidl != IntPtr.Zero)
                {
                    Marshal.FreeCoTaskMem(pidl);
                }
            }
            string parentDir = Path.GetDirectoryName(fullFilePath);
            return !string.IsNullOrEmpty(parentDir) && Directory.Exists(parentDir) && ShellOpenTarget(parentDir);
        }

        private static bool ShellOpenTarget(string fullPath)
        {
            IntPtr res = ShellExecuteW(IntPtr.Zero, "open", fullPath, null, null, SW_SHOWNORMAL);
            return res.ToInt64() > 32;
        }

        private static string RunInSta(string mode, string title, string filter, string initialDir)
        {
            if (Thread.CurrentThread.GetApartmentState() == ApartmentState.STA)
            {
                return ShowDialogOnSta(mode, title, filter, initialDir);
            }

            string result = "";
            Exception captured = null;
            Thread staThread = new Thread(delegate()
            {
                try
                {
                    result = ShowDialogOnSta(mode, title, filter, initialDir);
                }
                catch (Exception ex)
                {
                    captured = ex;
                }
            });
            staThread.SetApartmentState(ApartmentState.STA);
            staThread.Start();
            staThread.Join();
            if (captured != null) throw captured;
            return result;
        }

        private static string ShowDialogOnSta(string mode, string title, string filter, string initialDir)
        {
            Application.EnableVisualStyles();
            using (Form owner = new Form())
            {
                owner.TopMost = true;
                owner.ShowInTaskbar = false;
                owner.StartPosition = FormStartPosition.CenterScreen;
                owner.Opacity = 0;
                owner.Width = 1;
                owner.Height = 1;
                owner.Show();

                if (mode == "folder")
                {
                    using (FolderBrowserDialog dlg = new FolderBrowserDialog())
                    {
                        if (!string.IsNullOrEmpty(title))
                        {
                            dlg.Description = title;
                        }
                        if (!string.IsNullOrEmpty(initialDir) && Directory.Exists(initialDir))
                        {
                            dlg.SelectedPath = initialDir;
                        }
                        dlg.ShowNewFolderButton = true;
                        DialogResult res = dlg.ShowDialog(owner);
                        return (res == DialogResult.OK && !string.IsNullOrEmpty(dlg.SelectedPath))
                            ? dlg.SelectedPath
                            : "";
                    }
                }

                using (OpenFileDialog dlg = new OpenFileDialog())
                {
                    dlg.Title = string.IsNullOrEmpty(title) ? "Select Wallpaper (Image / Video)" : title;
                    dlg.Filter = string.IsNullOrEmpty(filter) ? DefaultMediaFilter : filter;
                    if (!string.IsNullOrEmpty(initialDir) && Directory.Exists(initialDir))
                    {
                        dlg.InitialDirectory = initialDir;
                    }
                    dlg.CheckFileExists = true;
                    dlg.Multiselect = false;
                    dlg.DereferenceLinks = true;
                    dlg.RestoreDirectory = true;
                    DialogResult res = dlg.ShowDialog(owner);
                    return (res == DialogResult.OK && !string.IsNullOrEmpty(dlg.FileName))
                        ? dlg.FileName
                        : "";
                }
            }
        }

        private static void WriteSelection(string selected, string outFile, bool useBase64)
        {
            UTF8Encoding utf8NoBom = new UTF8Encoding(false);
            string payload = "";
            if (!string.IsNullOrEmpty(selected))
            {
                payload = useBase64
                    ? Convert.ToBase64String(utf8NoBom.GetBytes(selected))
                    : selected;
            }
            if (!string.IsNullOrEmpty(outFile))
            {
                File.WriteAllText(outFile, payload, utf8NoBom);
                return;
            }
            if (payload.Length > 0)
            {
                using (Stream stdout = Console.OpenStandardOutput())
                {
                    byte[] bytes = utf8NoBom.GetBytes(payload);
                    stdout.Write(bytes, 0, bytes.Length);
                    stdout.Flush();
                }
            }
        }
    }
}
