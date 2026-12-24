"use strict";
/* ===== Terminal guidé : [objectif, motif accepté, solution, réponse, invite suivante] ===== */
const MISSIONS = {
  linux: { nom: "Linux : serveur web et droits", ch: "linux", prompt: "admin@srv-web:~$", flags: "", steps: [
    ["Créer le groupe compta", /^sudo (groupadd|addgroup) compta$/, "sudo groupadd compta", ""],
    ["Créer l'utilisateur alice avec son dossier personnel", /^sudo (useradd -m alice|useradd alice -m|adduser alice)$/, "sudo useradd -m alice", ""],
    ["Ajouter alice au groupe compta", /^sudo (usermod -aG compta alice|adduser alice compta|gpasswd -a alice compta)$/, "sudo usermod -aG compta alice", ""],
    ["Créer le dossier /srv/compta", /^sudo mkdir (-p )?\/srv\/compta\/?$/, "sudo mkdir /srv/compta", ""],
    ["Donner le dossier au groupe compta", /^sudo (chgrp compta|chown (root)?:compta) \/srv\/compta\/?$/, "sudo chgrp compta /srv/compta", ""],
    ["Droits : propriétaire et groupe complets, setgid, rien pour les autres", /^sudo chmod 2770 \/srv\/compta\/?$/, "sudo chmod 2770 /srv/compta", ""],
    ["Installer Apache", /^sudo apt(-get)? install (-y )?apache2( -y)?$/, "sudo apt install apache2", "Paramétrage de apache2 ... fait."],
    ["Activer le site intra.conf (déjà rédigé)", /^sudo a2ensite intra(\.conf)?$/, "sudo a2ensite intra", "Enabling site intra."],
    ["Vérifier la configuration Apache", /^sudo (apache2ctl|apachectl) configtest$/, "sudo apache2ctl configtest", "Syntax OK"],
    ["Recharger Apache", /^sudo systemctl (reload|restart) apache2$/, "sudo systemctl reload apache2", ""]] },
  ftp: { nom: "Linux : FTP et pare-feu", ch: "ftp", prompt: "admin@srv-ftp:~$", flags: "", steps: [
    ["Installer vsftpd", /^sudo apt(-get)? install (-y )?vsftpd( -y)?$/, "sudo apt install vsftpd", "Paramétrage de vsftpd ... fait."],
    ["Ouvrir SSH avant d'activer le pare-feu", /^sudo ufw allow (22(\/tcp)?|ssh|openssh)$/i, "sudo ufw allow 22/tcp", "Rules updated"],
    ["Ouvrir le port de contrôle FTP", /^sudo ufw allow (21(\/tcp)?|ftp)$/, "sudo ufw allow 21/tcp", "Rules updated"],
    ["Ouvrir la plage passive 40000 à 40100", /^sudo ufw allow 40000:40100\/tcp$/, "sudo ufw allow 40000:40100/tcp", "Rules updated"],
    ["Activer le pare-feu", /^sudo ufw enable$/, "sudo ufw enable", "Firewall is active"],
    ["Redémarrer vsftpd", /^sudo systemctl restart vsftpd$/, "sudo systemctl restart vsftpd", ""]] },
  windows: { nom: "Windows Server : AD, DHCP, partage", ch: "adds", prompt: "PS C:\\>", flags: "i", steps: [
    ["Installer le rôle AD DS avec les outils", /^install-windowsfeature (-name )?ad-domain-services -includemanagementtools$/i, "Install-WindowsFeature AD-Domain-Services -IncludeManagementTools", "Success : True"],
    ["Créer la forêt corp.lan avec DNS", /^install-addsforest -domainname "?corp\.lan"? -installdns$/i, "Install-ADDSForest -DomainName corp.lan -InstallDns", "Forêt créée. Redémarrage simulé."],
    ["Créer l'OU Compta à la racine du domaine", /^new-adorganizationalunit -name "?compta"?( -path "dc=corp,dc=lan")?$/i, "New-ADOrganizationalUnit -Name Compta", ""],
    ["Créer le groupe global GG_Compta", /^new-adgroup (-name )?"?gg_compta"? -groupscope global$/i, "New-ADGroup -Name GG_Compta -GroupScope Global", ""],
    ["Créer l'utilisateur amartin", /^new-aduser (-name )?"?amartin"?$/i, "New-ADUser -Name amartin", ""],
    ["Ajouter amartin au groupe", /^add-adgroupmember (-identity )?"?gg_compta"? -members "?amartin"?$/i, "Add-ADGroupMember GG_Compta -Members amartin", ""],
    ["Installer le rôle DHCP avec les outils", /^install-windowsfeature (-name )?dhcp -includemanagementtools$/i, "Install-WindowsFeature DHCP -IncludeManagementTools", "Success : True"],
    ["Autoriser le serveur DHCP dans AD", /^add-dhcpserverindc$/i, "Add-DhcpServerInDC", ""],
    ["Partager D:\\Compta sous le nom Compta", /^new-smbshare -name "?compta"? -path "?d:\\compta"?$/i, "New-SmbShare -Name Compta -Path D:\\Compta", "Compta  D:\\Compta"]] },
  cisco: { nom: "Cisco : VLAN et trunk", ch: "cisco", prompt: "Switch>", flags: "i", steps: [
    ["Passer en mode privilégié", /^(enable|en)$/i, "enable", "", "Switch#"],
    ["Entrer en configuration", /^(configure terminal|conf t)$/i, "configure terminal", "", "Switch(config)#"],
    ["Créer le VLAN 10", /^vlan 10$/i, "vlan 10", "", "Switch(config-vlan)#"],
    ["Le nommer COMPTA", /^name compta$/i, "name COMPTA", ""],
    ["Configurer l'interface g0/1", /^(interface|int) (g|gi|gigabitethernet) ?0\/1$/i, "interface g0/1", "", "Switch(config-if)#"],
    ["La passer en mode access", /^switchport mode access$/i, "switchport mode access", ""],
    ["L'affecter au VLAN 10", /^switchport access vlan 10$/i, "switchport access vlan 10", ""],
    ["Passer à l'interface g0/24", /^(interface|int) (g|gi|gigabitethernet) ?0\/24$/i, "interface g0/24", ""],
    ["La passer en trunk", /^switchport mode trunk$/i, "switchport mode trunk", ""],
    ["Revenir au mode privilégié", /^end$/i, "end", "", "Switch#"],
    ["Sauvegarder la configuration", /^(copy running-config startup-config|copy run start|write memory|wr)$/i, "copy running-config startup-config", "[OK]"]] }
};

pages.terminal = function (id) {
  const m = MISSIONS[id] || MISSIONS.linux, key = MISSIONS[id] ? id : "linux";
  S.lab = S.lab || {};
  let n = S.lab[key] || 0;
  app.innerHTML = `<h1>Terminal d'entraînement</h1>
    <p>Exercice guidé et simulé : il valide les commandes attendues. Commandes d'aide : <code>indice</code>, <code>solution</code>, <code>clear</code>.</p>
    <p>${Object.entries(MISSIONS).map(([k, v]) => `<a class="btn" href="#/terminal/${k}">${esc(v.nom)}</a>`).join(" ")}</p>
    <div class="card"><strong id="goal"></strong><div class="bar"><i id="pbar"></i></div></div>
    <pre id="out" style="height:320px;overflow:auto" aria-live="polite"></pre>
    <form id="f" style="display:flex;gap:8px;align-items:center;flex-wrap:wrap"><code id="pr"></code>
      <input id="in" style="flex:1;min-width:200px;font-family:monospace" autocomplete="off" autocapitalize="off" spellcheck="false" aria-label="Commande"><button>Entrée</button></form>
    <p><button id="reset" type="button">Recommencer la mission</button></p>`;
  const out = $("#out"), input = $("#in");
  const prompt = () => m.steps.slice(0, n).reduce((p, s) => s[4] || p, m.prompt);
  const print = t => { out.textContent += t + "\n"; out.scrollTop = out.scrollHeight; };
  const refresh = () => {
    $("#goal").textContent = n < m.steps.length ? `Étape ${n + 1}/${m.steps.length} : ${m.steps[n][0]}` : "Mission réussie. Refais-la maintenant sur une vraie VM.";
    $("#pbar").style.width = 100 * n / m.steps.length + "%"; $("#pr").textContent = prompt();
  };
  $("#f").onsubmit = e => {
    e.preventDefault();
    const c = input.value.trim().replace(/\s+/g, " "); input.value = "";
    if (!c) return;
    if (c === "clear") return void (out.textContent = "");
    print(prompt() + " " + c);
    const s = m.steps[n];
    if (!s) return print("Mission terminée.");
    if (c === "indice") return print("Indice : la commande commence par « " + s[2].split(" ").slice(0, 2).join(" ") + " »");
    if (c === "solution") { S.hard[m.ch] = true; save(); return print(s[2] + "\n(chapitre ajouté à tes points faibles)"); }
    if (!s[1].test(c)) return print("Commande non attendue à cette étape. Vérifie la syntaxe ou tape « indice ».");
    if (s[3]) print(s[3]);
    S.lab[key] = ++n; save(); refresh();
  };
  $("#reset").onclick = () => { S.lab[key] = 0; save(); pages.terminal(key); };
  refresh();
};

/* ===== Vraie machine Linux dans le navigateur (émulateur v86) ===== */
const V86 = "https://cdn.jsdelivr.net/npm/v86@latest/build/";
const BIOS = "https://cdn.jsdelivr.net/gh/copy/v86@master/bios/";
let vm = null, vmRun = 0;
function stopVM() { vmRun++; if (vm) { try { vm.destroy(); } catch (e) {} vm = null; } }
const loadEmulator = () => window.V86 || window.V86Starter ? Promise.resolve() : new Promise((ok, ko) => {
  const s = document.createElement("script");
  s.src = V86 + "libv86.js"; s.onload = ok; s.onerror = () => { s.remove(); ko(new Error("Émulateur inaccessible (réseau).")); };
  document.head.appendChild(s);
});

pages.vm = function () {
  app.innerHTML = `<h1>VM Linux intégrée</h1>
    <p>Un vrai noyau Linux émulé dans cette page : commandes, fichiers, droits. Image minimale : pas d'apt, d'Apache ni de systemd, pas d'Internet.</p>
    <div class="card"><p>1. Choisis une image ISO Linux légère (voir README), ou place-la dans <code>vm/linux.iso</code>.</p>
      <input type="file" id="iso" accept=".iso" aria-label="Image ISO"> <button id="start" class="primary">Démarrer la VM</button> <button id="stop">Arrêter</button>
      <p id="st" class="mut" role="status"></p></div>
    <div id="screen" tabindex="0" style="background:#000;color:#ddd;overflow:auto;border-radius:10px;padding:8px;min-height:120px">
      <div style="white-space:pre;font:14px monospace;line-height:14px"></div><canvas style="display:none"></canvas></div>
    <p class="mut">Clique dans l'écran pour taper. Essaie : <code>uname -a</code>, <code>ls -l</code>, <code>chmod 640 fichier</code>. Tout est effacé à l'arrêt.</p>`;
  const status = t => { const e = $("#st"); if (e) e.textContent = t; };
  $("#stop").onclick = () => { stopVM(); status("VM arrêtée."); };
  $("#start").onclick = async () => {
    stopVM();
    const run = vmRun;
    try {
      status("Chargement…");
      const file = $("#iso").files[0];
      let cdrom;
      if (file) cdrom = { buffer: await file.arrayBuffer() };
      else {
        const r = await fetch("vm/linux.iso").catch(() => null);
        if (!r || !r.ok) return status("Aucune image : choisis un fichier ISO.");
        cdrom = { buffer: await r.arrayBuffer() };
      }
      await loadEmulator();
      if (run !== vmRun) return;
      const Emulator = window.V86 || window.V86Starter;
      vm = new Emulator({ wasm_path: V86 + "v86.wasm", memory_size: 128 * 1024 * 1024, vga_memory_size: 2 * 1024 * 1024,
        screen_container: $("#screen"), bios: { url: BIOS + "seabios.bin" }, vga_bios: { url: BIOS + "vgabios.bin" }, cdrom, autostart: true });
      status("VM lancée. Le démarrage peut prendre un moment.");
    } catch (e) { status("Échec : " + e.message); }
  };
};
addEventListener("hashchange", stopVM);
route();
