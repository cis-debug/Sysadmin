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

/* Explications par étape : [qui parle, message, à quoi sert la commande, [mot, sens]..., élément ajouté au schéma] */
const H = {
linux: [
 ["Sami (chef IT)","La compta arrive. Il leur faut un groupe à eux.","Un groupe permet de donner des droits à plusieurs personnes d'un coup.",[["sudo","agir en administrateur"],["groupadd","créer un groupe"],["compta","son nom"]],"👥 Groupe compta"],
 ["RH","Alice commence lundi. Crée son compte.","Chaque personne a son compte, jamais de compte partagé.",[["useradd","créer un utilisateur"],["-m","créer aussi son dossier /home"],["alice","son identifiant"]],"👩 alice"],
 ["Sami","Mets Alice dans la compta.","-aG ajoute un groupe sans retirer les autres. Sans le a, elle perdrait ses autres groupes.",[["usermod","modifier un utilisateur"],["-aG","ajouter à un groupe"],["compta","le groupe"],["alice","la personne"]],"🔗 alice ∈ compta"],
 ["Alice","On range nos factures où ?","/srv contient les données servies par le serveur.",[["mkdir","créer un dossier"],["/srv/compta","son chemin"]],"📁 /srv/compta"],
 ["Sami","Ce dossier doit appartenir à la compta.","chgrp change le groupe propriétaire.",[["chgrp","changer le groupe"],["compta","nouveau groupe"],["/srv/compta","le dossier"]],"🏷️ groupe : compta"],
 ["Auditeur","Les autres services ne doivent rien voir.","2 = les nouveaux fichiers héritent du groupe. 7 = propriétaire, 7 = groupe, 0 = les autres.",[["chmod","changer les droits"],["2770","setgid + rwx rwx ---"],["/srv/compta","la cible"]],"🔒 droits 2770"],
 ["Sami","Maintenant, l'intranet. Il faut un serveur web.","apt installe un logiciel depuis les dépôts.",[["apt","gestionnaire de paquets"],["install","installer"],["apache2","le serveur web"]],"🌐 Apache"],
 ["Direction","Le site intra doit être en ligne.","a2ensite active un site décrit dans sites-available.",[["a2ensite","activer un site"],["intra","le fichier intra.conf"]],"📰 site intra"],
 ["Sami","Vérifie avant de recharger !","Une faute dans la configuration peut arrêter tous les sites.",[["apache2ctl","contrôle d'Apache"],["configtest","tester la syntaxe"]],"✅ configuration testée"],
 ["Direction","Alors, ça marche ?","reload relit la configuration sans couper le service.",[["systemctl","gérer les services"],["reload","recharger"],["apache2","le service"]],"🚀 intranet en ligne"]],
ftp: [
 ["Sami","Un prestataire doit nous envoyer des fichiers.","vsftpd est un serveur FTP léger.",[["apt","gestionnaire de paquets"],["install","installer"],["vsftpd","le serveur FTP"]],"📦 vsftpd"],
 ["Sami","Avant le pare-feu, garde ta porte d'entrée.","Sans SSH autorisé, tu te bloques hors du serveur.",[["ufw","le pare-feu"],["allow","autoriser"],["22/tcp","SSH"]],"🚪 SSH 22"],
 ["Prestataire","Je n'arrive pas à me connecter.","Le port 21 sert aux commandes FTP.",[["allow","autoriser"],["21/tcp","contrôle FTP"]],"🚪 FTP 21"],
 ["Prestataire","Je vois le serveur, mais pas la liste.","Les données passent par les ports passifs.",[["allow","autoriser"],["40000:40100/tcp","plage passive"]],"🚪 40000-40100"],
 ["Sami","Tout est prêt : active le mur.","Les règles ne s'appliquent qu'une fois le pare-feu actif.",[["ufw","le pare-feu"],["enable","activer"]],"🧱 pare-feu actif"],
 ["Sami","Applique ta configuration FTP.","restart relance le service avec ses nouveaux réglages.",[["restart","redémarrer"],["vsftpd","le service"]],"🚀 FTP en service"]],
windows: [
 ["Direction","On a 40 comptes à gérer. Il faut un annuaire.","AD DS est le rôle qui crée un annuaire Active Directory.",[["Install-WindowsFeature","ajouter un rôle"],["AD-Domain-Services","le rôle AD DS"],["-IncludeManagementTools","avec les consoles"]],"📦 rôle AD DS"],
 ["Sami","Crée le domaine corp.lan.","Le serveur devient contrôleur de domaine et DNS.",[["Install-ADDSForest","créer la forêt"],["-DomainName","nom du domaine"],["-InstallDns","avec le DNS"]],"🏰 corp.lan + DNS"],
 ["Sami","Range la compta à part.","Une OU organise les objets et reçoit des GPO.",[["New-ADOrganizationalUnit","créer une OU"],["-Name","son nom"]],"🗂️ OU Compta"],
 ["Sami","Il faut un groupe pour leurs droits.","Les droits se donnent à des groupes, pas à des personnes.",[["New-ADGroup","créer un groupe"],["-GroupScope","portée"],["Global","regroupe des comptes"]],"👥 GG_Compta"],
 ["RH","Voici A. Martin.","Sans mot de passe, le compte est créé désactivé. En production, on ajoute -AccountPassword et -Enabled.",[["New-ADUser","créer un compte"],["-Name","son nom"]],"👤 amartin"],
 ["Sami","Donne-lui sa place dans l'équipe.","Il hérite des droits du groupe.",[["Add-ADGroupMember","ajouter un membre"],["GG_Compta","le groupe"],["-Members","qui"]],"🔗 amartin ∈ GG_Compta"],
 ["Utilisateur","Mon PC n'a pas d'adresse IP.","DHCP distribue les adresses automatiquement.",[["Install-WindowsFeature","ajouter un rôle"],["DHCP","le rôle"]],"📡 rôle DHCP"],
 ["Sami","Le DHCP ne distribue rien...","Dans un domaine, il doit être autorisé. Il faudra ensuite créer une étendue.",[["Add-DhcpServerInDC","autoriser ce serveur dans AD"]],"✅ DHCP autorisé"],
 ["Alice","Il nous faut un dossier partagé.","Par défaut le partage est en lecture seule : on règle ensuite les droits.",[["New-SmbShare","créer un partage"],["-Name","nom réseau"],["-Path","dossier local"]],"📁 partage Compta"]],
cisco: [
 ["Sami","Le switch est neuf. Prends les commandes.","enable donne le mode privilégié. Regarde l'invite passer de > à #.",[["enable","mode privilégié"]],"🔑 mode #"],
 ["Sami","Passe en configuration.","Seul ce mode modifie le switch.",[["configure","configurer"],["terminal","au clavier"]],"⚙️ configuration"],
 ["Sami","Isole la compta du reste.","Un VLAN est un réseau virtuel séparé.",[["vlan","créer ou ouvrir"],["10","son numéro"]],"🟩 VLAN 10"],
 ["Sami","Donne-lui un nom lisible.","Le prochain technicien te remerciera.",[["name","nommer"],["COMPTA","le nom"]],"🏷️ COMPTA"],
 ["Alice","Mon PC est branché sur le port 1.","On configure un port à la fois.",[["interface","choisir un port"],["g0/1","GigabitEthernet 0/1"]],"🔌 port g0/1"],
 ["Sami","C'est un port pour un poste.","access = un seul VLAN.",[["switchport","réglage du port"],["mode","type"],["access","poste utilisateur"]],"💻 mode access"],
 ["Sami","Mets ce port chez la compta.","Le PC rejoint le VLAN 10.",[["access","port poste"],["vlan","dans le VLAN"],["10","la compta"]],"🔗 g0/1 → VLAN 10"],
 ["Sami","Le port 24 va vers le routeur.","Change de port.",[["interface","choisir un port"],["g0/24","le lien montant"]],"🔌 port g0/24"],
 ["Sami","Il doit transporter tous les VLAN.","Un trunk étiquette chaque trame (802.1Q).",[["mode","type"],["trunk","plusieurs VLAN"]],"🚚 trunk"],
 ["Sami","Sors de la configuration.","end revient au mode privilégié.",[["end","terminer"]],"↩️ retour #"],
 ["Sami","Coupure de courant prévue ce soir !","Sans sauvegarde, tout disparaît au redémarrage.",[["copy","copier"],["running-config","config en mémoire"],["startup-config","config de démarrage"]],"💾 sauvegardé"]]
};

pages.terminal = function (id) {
  const key = MISSIONS[id] ? id : "linux", m = MISSIONS[key], h = H[key];
  S.lab = S.lab || {};
  let n = S.lab[key] || 0;
  app.innerHTML = `<h1>Interventions chez NovaTech</h1>
    <p>Une demande arrive, tu la règles. Touche les blocs dans le bon ordre ou tape la commande. <span class="mut">(Simulation.)</span></p>
    <div class="grid">${Object.entries(MISSIONS).map(([k, v]) => `<a class="card ${k === key ? "sel" : ""}" href="#/terminal/${k}"><strong>${esc(v.nom)}</strong><div class="bar"><i style="width:${100 * (S.lab[k] || 0) / v.steps.length}%"></i></div></a>`).join("")}</div>
    <div class="card" id="story"></div>
    <div class="term"><div class="dots"><i></i><i></i><i></i> ${esc(m.nom)}</div><div id="out" aria-live="polite"></div>
      <form id="f"><code id="pr"></code><input id="in" autocomplete="off" autocapitalize="off" spellcheck="false" aria-label="Commande" placeholder="ta commande ici"><button>▶</button></form></div>
    <div id="chips" class="chips"></div>
    <h2>Ce que tu as construit</h2><div id="built" class="chips"></div>
    <p><button id="reset" type="button">Recommencer</button></p>`;
  const out = $("#out"), input = $("#in");
  const prompt = () => m.steps.slice(0, n).reduce((p, s) => s[4] || p, m.prompt);
  const print = (t, cls = "") => { const d = document.createElement("div"); d.className = cls; d.textContent = t; out.appendChild(d); out.scrollTop = out.scrollHeight; };
  const refresh = () => {
    const done = n >= m.steps.length, x = h[n];
    $("#story").innerHTML = done ? `<h3>🏆 Intervention terminée</h3><p>Refais-la sur une vraie VM, sans aide.</p>` :
      `<p class="mut">Étape ${n + 1}/${m.steps.length}</p><p class="bubble"><strong>${esc(x[0])} :</strong> « ${esc(x[1])} »</p>
       <p>🎯 <strong>${esc(m.steps[n][0])}</strong></p><p>💡 ${esc(x[2])}</p>
       <details><summary>Décoder les mots de la commande</summary>${x[3].map(([w, d]) => `<p><code>${esc(w)}</code> : ${esc(d)}</p>`).join("")}</details>
       <button type="button" id="sol">Montrer la réponse</button>`;
    $("#built").innerHTML = m.steps.length && n ? h.slice(0, n).map(s => `<span class="tile">${esc(s[4])}</span>`).join("") : '<span class="mut">Rien pour le moment.</span>';
    $("#pr").textContent = prompt();
    $("#chips").innerHTML = "";
    if (done) return;
    shuffle(m.steps[n][2].split(" ")).forEach(w => {
      const b = document.createElement("button"); b.type = "button"; b.textContent = w;
      b.onclick = () => { input.value = (input.value + " " + w).trim(); };
      $("#chips").appendChild(b);
    });
    const erase = document.createElement("button"); erase.type = "button"; erase.textContent = "⌫ effacer";
    erase.onclick = () => { input.value = ""; }; $("#chips").appendChild(erase);
    $("#sol").onclick = () => { S.hard[m.ch] = true; save(); print("Réponse : " + m.steps[n][2], "hint"); };
  };
  $("#f").onsubmit = e => {
    e.preventDefault();
    const c = input.value.trim().replace(/\s+/g, " "), s = m.steps[n];
    if (!c || !s) return;
    input.value = ""; print(prompt() + " " + c, "cmd");
    if (!s[1].test(c)) {
      const want = s[2].split(" "), got = c.split(" ");
      let tip = "Pas encore. Vérifie l'ordre et l'orthographe.";
      if (want[0] === "sudo" && got[0] !== "sudo") tip = "Il manque les droits administrateur : commence par sudo.";
      else if (got[0].toLowerCase() !== want[0].toLowerCase()) tip = "Le premier mot n'est pas le bon.";
      else if (got.length < want.length) tip = "Bon début, il manque quelque chose.";
      return print("✗ " + tip, "ko");
    }
    if (s[3]) print(s[3]);
    print("✓ " + h[n][4], "ok");
    S.lab[key] = ++n; save(); refresh();
  };
  $("#reset").onclick = () => { S.lab[key] = 0; save(); pages.terminal(key); };
  refresh();
};

/* ===== Bac à sable Linux : fichiers, utilisateurs et droits simulés ===== */
function newBox() {
  const dir = (m, u, g, c = {}) => ({ d: true, m, u, g, c });
  const box = { user: "admin", cwd: "/home/admin", users: { root: ["root"], admin: ["admin", "sudo"] }, groups: ["root", "admin", "sudo"],
    root: dir(0o755, "root", "root", { home: dir(0o755, "root", "root", { admin: dir(0o755, "admin", "admin") }), srv: dir(0o755, "root", "root") }) };
  const parts = p => (p.startsWith("/") ? p : box.cwd + "/" + p).split("/").reduce((a, x) => { if (x === "..") a.pop(); else if (x && x !== ".") a.push(x); return a; }, []);
  const can = (n, bit) => box.user === "root" || !!(((n.u === box.user ? n.m >> 6 : box.users[box.user].includes(n.g) ? n.m >> 3 : n.m) & 7) & bit);
  const get = p => parts(p).reduce((n, x) => {
    if (!n.d) throw "Pas un dossier";
    if (!can(n, 1)) throw "Permission non accordée";
    if (!Object.hasOwn(n.c, x)) throw p + " : n'existe pas";
    return n.c[x];
  }, box.root);
  const parent = p => {
    const a = parts(p), name = a.pop();
    if (!name) throw "Chemin invalide";
    const d = get("/" + a.join("/"));
    if (!d.d) throw "Pas un dossier";
    return [d, name];
  };
  const write = d => { if (!can(d, 2) || !can(d, 1)) throw "Permission non accordée"; };
  const make = (p, isDir) => {
    const [d, name] = parent(p);
    if (Object.hasOwn(d.c, name)) throw name + " existe déjà";
    write(d);
    const sg = d.m & 0o2000;
    d.c[name] = isDir ? dir(0o755 | sg, box.user, sg ? d.g : box.users[box.user][0]) : { m: 0o644, u: box.user, g: sg ? d.g : box.users[box.user][0], c: "" };
    return d.c[name];
  };
  const rights = n => {
    const t = [6, 3, 0].map(s => (n.m >> s & 4 ? "r" : "-") + (n.m >> s & 2 ? "w" : "-") + (n.m >> s & 1 ? "x" : "-"));
    if (n.m & 0o2000) t[1] = t[1].slice(0, 2) + (n.m & 0o10 ? "s" : "S");
    return (n.d ? "d" : "-") + t.join("");
  };
  const owner = n => { if (box.user !== "root" && n.u !== box.user) throw "Opération non permise"; };
  const root = () => { if (box.user !== "root") throw "Permission non accordée (essaie avec sudo)"; };
  const run = line => {
    let [cmd, ...a] = line.trim().split(/\s+/);
    if (cmd === "sudo") {
      if (!box.users[box.user].includes("sudo") && box.user !== "root") throw box.user + " n'est pas dans le groupe sudo";
      const me = box.user; box.user = "root";
      try { if (["su", "cd", "exit"].includes(a[0])) throw "Non disponible avec sudo ici"; return run(a.join(" ")); }
      finally { box.user = me; }
    }
    const flags = a.filter(x => x[0] === "-").join(""), args = a.filter(x => x[0] !== "-");
    const need = k => { if (args.length < k) throw "Il manque un argument. Tape help."; };
    switch (cmd) {
      case "help": return "pwd ls cd mkdir touch echo cat rm chmod chown chgrp\nuseradd groupadd usermod su exit id whoami sudo clear";
      case "pwd": return box.cwd;
      case "whoami": return box.user;
      case "id": { const u = args[0] || box.user; if (!Object.hasOwn(box.users, u)) throw "Utilisateur inconnu"; return u + " : groupes " + box.users[u].join(", "); }
      case "cd": { const p = args[0] || "/home/" + box.user, n = get(p); if (!n.d) throw "Pas un dossier"; if (!can(n, 1)) throw "Permission non accordée"; box.cwd = "/" + parts(p).join("/"); return ""; }
      case "ls": {
        const n = get(args[0] || "."); if (!can(n, 4)) throw "Permission non accordée";
        const list = n.d ? Object.entries(n.c) : [[args[0], n]];
        return flags.includes("l") ? list.map(([k, v]) => `${rights(v)} ${v.u} ${v.g} ${k}`).join("\n") : list.map(([k]) => k).join("  ");
      }
      case "mkdir": need(1); args.forEach(p => { if (flags.includes("p")) parts(p).reduce((b, x) => { const q = b + "/" + x; try { get(q); } catch (e) { make(q, true); } return q; }, ""); else make(p, true); }); return "";
      case "touch": need(1); args.forEach(p => { try { get(p); } catch (e) { make(p, false); } }); return "";
      case "cat": { need(1); const n = get(args[0]); if (n.d) throw "C'est un dossier"; if (!can(n, 4)) throw "Permission non accordée"; return n.c; }
      case "echo": {
        const x = a.join(" ").match(/^(.*?)\s*(>>?)\s*(\S+)$/);
        if (!x) return a.join(" ").replace(/"/g, "");
        let n; try { n = get(x[3]); } catch (e) { n = make(x[3], false); }
        if (n.d) throw "C'est un dossier"; if (!can(n, 2)) throw "Permission non accordée";
        n.c = (x[2] === ">>" ? n.c : "") + x[1].replace(/"/g, "") + "\n"; return "";
      }
      case "rm": { need(1); args.forEach(p => { const [d, name] = parent(p), n = get(p); if (n.d && !/r/.test(flags)) throw "C'est un dossier : utilise rm -r"; write(d); delete d.c[name]; }); return ""; }
      case "chmod": {
        need(2); const n = get(args[1]); owner(n);
        const s = args[0].match(/^([ugoa]*)([+-])([rwx]+)$/);
        if (/^[0-7]{3,4}$/.test(args[0])) n.m = parseInt(args[0], 8);
        else if (s) { let bits = 0; const v = [...s[3]].reduce((t, c) => t | { r: 4, w: 2, x: 1 }[c], 0); for (const w of (s[1] || "a").replace("a", "ugo")) bits |= v << { u: 6, g: 3, o: 0 }[w]; n.m = s[2] === "+" ? n.m | bits : n.m & ~bits; }
        else throw "Mode invalide (ex : 750 ou u+x)";
        return "";
      }
      case "chown": case "chgrp": {
        need(2); root(); const n = get(args[1]);
        const [u, g] = cmd === "chgrp" ? ["", args[0]] : args[0].split(":");
        if (u && !Object.hasOwn(box.users, u)) throw "Utilisateur inconnu : " + u;
        if (g && !box.groups.includes(g)) throw "Groupe inconnu : " + g;
        if (u) n.u = u; if (g) n.g = g; return "";
      }
      case "groupadd": need(1); root(); if (box.groups.includes(args[0])) throw "Ce groupe existe"; box.groups.push(args[0]); return "";
      case "useradd": {
        need(1); root(); const u = args[0];
        if (!/^[a-z][a-z0-9_-]*$/.test(u) || Object.hasOwn(box.users, u) || box.groups.includes(u)) throw "Nom invalide ou déjà utilisé";
        box.users[u] = [u]; box.groups.push(u); if (flags.includes("m")) box.root.c.home.c[u] = dir(0o750, u, u); return "";
      }
      case "usermod": {
        need(2); root(); const [g, u] = args;
        if (flags !== "-aG") throw "Utilise : usermod -aG groupe utilisateur";
        if (!box.groups.includes(g) || !Object.hasOwn(box.users, u)) throw "Groupe ou utilisateur inconnu";
        if (!box.users[u].includes(g)) box.users[u].push(g); return "";
      }
      case "su": { need(1); if (!Object.hasOwn(box.users, args[0])) throw "Utilisateur inconnu"; box.user = args[0]; box.cwd = "/"; return "Tu es maintenant " + args[0] + " (exit pour revenir)"; }
      case "exit": box.user = "admin"; box.cwd = "/home/admin"; return "";
      default: throw cmd + " : commande inconnue (tape help)";
    }
  };
  const at = p => p.split("/").filter(Boolean).reduce((n, x) => n && n.d && Object.hasOwn(n.c, x) ? n.c[x] : null, box.root);
  return { box, run, rights, at };
}

/* Défis : [titre, explication, commandes à essayer, test] */
const QUESTS = [
  ["Crée le coin de la compta", "Un groupe compta et un dossier /srv/compta.", ["sudo groupadd compta", "sudo mkdir /srv/compta"], s => s.box.groups.includes("compta") && !!s.at("/srv/compta")],
  ["Embauche Alice", "Alice a un compte et fait partie de compta.", ["sudo useradd -m alice", "sudo usermod -aG compta alice"], s => !!s.box.users.alice && s.box.users.alice.includes("compta")],
  ["Ferme la porte aux autres", "Le dossier appartient au groupe compta, avec les droits 2770.", ["sudo chgrp compta /srv/compta", "sudo chmod 2770 /srv/compta", "ls -l /srv"], s => { const d = s.at("/srv/compta"); return !!d && d.g === "compta" && d.m === 0o2770; }],
  ["Vérifie côté Alice", "Connecte-toi en tant qu'Alice et crée une facture.", ["su alice", "touch /srv/compta/facture.txt"], s => { const f = s.at("/srv/compta/facture.txt"); return !!f && f.u === "alice"; }],
  ["Joue l'intrus", "Crée bob (hors compta) et constate qu'il est bloqué.", ["exit", "sudo useradd -m bob", "su bob", "ls /srv/compta"], s => s.denied]
];
let SB = null;

pages.vm = function () {
  SB = SB || newBox();
  app.innerHTML = `<h1>Bac à sable Linux</h1>
    <p>Rien à installer. Tape une commande ou touche une suggestion, et regarde le serveur changer. <span class="mut">(Linux simulé : commandes de fichiers, comptes et droits.)</span></p>
    <div class="card" id="quest"></div><div class="chips" id="sugg"></div>
    <div class="term"><div class="dots"><i></i><i></i><i></i> srv-labo</div><div id="out" aria-live="polite"></div>
      <form id="f"><code id="pr"></code><input id="in" autocomplete="off" autocapitalize="off" spellcheck="false" aria-label="Commande" placeholder="help"><button>▶</button></form></div>
    <h2>Le serveur en direct</h2><div class="card" id="tree"></div>
    <p class="mut">r = lire, w = écrire, x = entrer. Trois blocs : propriétaire, groupe, autres.</p>
    <p><button id="reset" type="button">Repartir de zéro</button></p>
    <details class="card"><summary>Mode avancé : démarrer un vrai Linux (fichier ISO nécessaire)</summary>
      <ol><li>Télécharge <code>linux.iso</code> depuis la section <em>Testing</em> du <a href="https://github.com/copy/v86" target="_blank" rel="noopener">projet v86</a>.</li><li>Choisis le fichier ci-dessous.</li><li>Appuie sur Démarrer, puis clique dans l'écran noir.</li></ol>
      <input type="file" id="iso" accept=".iso" aria-label="Image ISO"> <button id="start" class="primary">Démarrer</button> <button id="stop">Arrêter</button><p id="st" class="mut" role="status"></p>
      <div id="screen" tabindex="0" style="background:#000;color:#ddd;overflow:auto;border-radius:10px;padding:8px"><div style="white-space:pre;font:14px monospace;line-height:14px"></div><canvas style="display:none"></canvas></div></details>`;
  const out = $("#out"), input = $("#in");
  const print = (t, cls = "") => { const d = document.createElement("div"); d.className = cls; d.textContent = t; out.appendChild(d); out.scrollTop = out.scrollHeight; };
  const prompt = () => `${SB.box.user}@srv-labo:${SB.box.cwd}${SB.box.user === "root" ? "#" : "$"}`;
  const tree = (n, name) => `<li><span class="${n.d ? "ok" : ""}">${n.d ? "📁" : "📄"} ${esc(name)}</span> <code>${SB.rights(n)}</code> <small class="mut">${esc(n.u)}:${esc(n.g)}</small>${n.d ? `<ul>${Object.entries(n.c).map(([k, v]) => tree(v, k)).join("")}</ul>` : ""}</li>`;
  const refresh = () => {
    const i = QUESTS.findIndex((q, k) => !SB["q" + k]);
    $("#quest").innerHTML = `<p>${QUESTS.map((_, k) => SB["q" + k] ? "⭐" : "☆").join(" ")}</p>` + (i < 0 ? "<h3>🏆 Tous les défis réussis</h3>" : `<h3>Défi ${i + 1} : ${esc(QUESTS[i][0])}</h3><p>${esc(QUESTS[i][1])}</p>`);
    $("#sugg").innerHTML = "";
    (i < 0 ? ["ls -l /srv", "help"] : QUESTS[i][2]).forEach(c => {
      const b = document.createElement("button"); b.type = "button"; b.textContent = c;
      b.onclick = () => { input.value = c; input.focus(); }; $("#sugg").appendChild(b);
    });
    $("#tree").innerHTML = `<ul class="tree">${tree(SB.box.root, "/")}</ul><p class="mut">👤 ${Object.keys(SB.box.users).map(u => esc(u + " (" + SB.box.users[u].join(", ") + ")")).join(" · ")}</p>`;
    $("#pr").textContent = prompt();
  };
  $("#f").onsubmit = e => {
    e.preventDefault();
    const c = input.value.trim(); if (!c) return;
    input.value = "";
    if (c === "clear") return void (out.textContent = "");
    print(prompt() + " " + c, "cmd");
    try { const r = SB.run(c); if (r) print(r); }
    catch (x) {
      print(String(x), "ko");
      if (SB.box.user === "bob" && /compta/.test(c) && /Permission/.test(x)) SB.denied = true;
    }
    QUESTS.forEach((q, k) => { if (!SB["q" + k] && (k === 0 || SB["q" + (k - 1)]) && q[3](SB)) { SB["q" + k] = true; print("⭐ Défi réussi : " + q[0], "ok"); } });
    refresh();
  };
  $("#reset").onclick = () => { stopVM(); SB = newBox(); pages.vm(); };
  refresh();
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
