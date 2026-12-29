const BLOCS = ["Mise à niveau et intégration", "Réseaux fondamentaux", "Administration Windows, Linux et AD", "Cloud computing et AWS"];
const CH = [];
const C = (id, bloc, titre, rappel, cmd, pieges, exos, quiz, projet) =>
  CH.push({ id, bloc, titre, rappel, cmd, pieges, exos, quiz, projet });
/* Format quiz : [question, bonne réponse, mauvaise, mauvaise, explication] */

C("reseaux", 0, "Réseaux : adressage IP, binaire, DNS, DHCP",
["Une adresse IPv4 = 32 bits = 4 octets. Poids d'un octet : 128 64 32 16 8 4 2 1.",
 "Classes (premier octet) : A 1-126, B 128-191, C 192-223, D 224-239 (multicast), E 240-255. 127 = boucle locale.",
 "Plages privées : 10.0.0.0/8, 172.16.0.0/12, 192.168.0.0/16. 169.254.x.x (APIPA) = aucun DHCP n'a répondu.",
 "Hôtes utilisables = 2^(32 - préfixe) - 2.",
 "DNS traduit un nom en IP (A, AAAA, CNAME, MX, PTR). DHCP distribue la configuration : Discover, Offer, Request, Ack (UDP 67/68)."],
String.raw`ipconfig /all            (Windows)
ipconfig /release && ipconfig /renew
ip a ; ip route          (Linux)
nslookup exemple.com
ping 192.168.1.1`,
["Confondre adresse réseau (bits hôte à 0) et broadcast (bits hôte à 1).",
 "Le pas d'un sous-réseau = 256 - valeur du masque dans l'octet concerné (/26 : 256-192 = 64).",
 "Un ping par IP qui marche mais pas par nom : c'est le DNS."],
[["Convertis 200 en binaire et 10101100 en décimal.", "200 = 11001000 ; 10101100 = 172."],
 ["Pour 192.168.10.77/26 : réseau, broadcast, nombre d'hôtes ?", "Réseau 192.168.10.64, broadcast 192.168.10.127, 62 hôtes."],
 ["Découpe 192.168.1.0/24 en 4 sous-réseaux égaux.", "/26 : .0, .64, .128, .192 (62 hôtes chacun)."]],
[["Combien d'hôtes utilisables en /27 ?", "30", "32", "62", "2^5 - 2 = 30."],
 ["Quelle adresse est privée ?", "172.20.1.5", "172.32.1.5", "192.169.1.5", "La plage va de 172.16 à 172.31."],
 ["Un PC a l'adresse 169.254.12.8. Que se passe-t-il ?", "Aucun serveur DHCP n'a répondu", "Le DNS est en panne", "L'adresse est publique", "C'est une adresse APIPA."],
 ["Quel enregistrement DNS fait IP vers nom ?", "PTR", "MX", "CNAME", "PTR sert à la résolution inverse."],
 ["Classe de l'adresse 150.10.1.1 ?", "B", "A", "C", "150 est entre 128 et 191."]],
{ nom: "Plan d'adressage d'une PME", contexte: "Une entreprise de 4 services (Direction 10, Compta 25, Commercial 50, IT 12 postes) reçoit 192.168.50.0/24.",
 taches: ["Calculer un plan VLSM, du plus grand service au plus petit", "Réserver passerelles, serveurs et plages DHCP", "Dessiner le schéma réseau", "Tester le plan avec des VM Proxmox ou VMware"],
 preuve: ["Tableau d'adressage", "Schéma", "Captures de ping entre VM"] });

C("windows", 0, "Windows : disques, utilisateurs, notifications, RAID",
["Gestion des disques : <code>diskmgmt.msc</code>. MBR : 2 To max et 4 partitions principales ; GPT : au-delà.",
 "Utilisateurs locaux : <code>lusrmgr.msc</code> (éditions Pro). Compte standard pour le quotidien.",
 "Notifications : Paramètres > Système > Notifications (ne pas déranger, par application).",
 "RAID 0 : vitesse, aucune tolérance. RAID 1 : miroir. RAID 5 : 3 disques min, 1 panne. RAID 6 : 4 min, 2 pannes. RAID 10 : 4 min.",
 "Le RAID n'est pas une sauvegarde."],
String.raw`diskpart
  list disk
  select disk 1        (vérifier la taille avant tout)
  convert gpt
  create partition primary
  format fs=ntfs quick label=DATA
  assign letter=E
net user alice * /add
net localgroup Utilisateurs alice /add`,
["« clean » dans diskpart efface la table du mauvais disque en une seconde.",
 "Capacité RAID 5 = (n-1) × plus petit disque ; RAID 6 = (n-2) ×.",
 "Un compte Administrateur pour tout le monde est une faute grave en entreprise."],
[["4 disques de 2 To : capacité en RAID 0, 5, 6, 10 ?", "8 To, 6 To, 4 To, 4 To."],
 ["Ajoute 2 disques virtuels à une VM Windows et crée un volume en miroir.", "diskmgmt.msc > clic droit > Nouveau volume en miroir (disques dynamiques) ou Espaces de stockage."],
 ["Crée un utilisateur standard et désactive les notifications d'une application.", "net user nom * /add, puis Paramètres > Système > Notifications."]],
[["Quel RAID tolère 2 pannes de disques quelconques ?", "RAID 6", "RAID 5", "RAID 0", "RAID 6 a une double parité."],
 ["3 disques de 4 To en RAID 5 offrent :", "8 To", "12 To", "4 To", "(3-1) × 4."],
 ["Pour un disque de 4 To, on choisit :", "GPT", "MBR", "FAT32", "MBR est limité à 2 To."],
 ["Quelle console gère les partitions ?", "diskmgmt.msc", "devmgmt.msc", "services.msc", "devmgmt = périphériques."]],
{ nom: "Poste de travail d'entreprise", contexte: "Préparer le poste d'un nouvel employé dans une VM.",
 taches: ["Installer Windows et séparer système et données", "Créer un compte standard et un compte administrateur", "Configurer les notifications", "Simuler la panne d'un disque d'un miroir et le remplacer", "Faire un snapshot final"],
 preuve: ["Procédure d'installation d'une page", "Captures avant et après la panne"] });

C("linux", 0, "Linux : introduction, commandes, chmod",
["Linux = un noyau ; les distributions (Debian, Ubuntu, Rocky) ajoutent les outils.",
 "Arborescence : /etc (config), /home, /var/log (journaux), /root, /tmp.",
 "Droits : r=4, w=2, x=1 pour propriétaire, groupe, autres. 750 = rwxr-x---.",
 "Sur un dossier, x permet d'y entrer et r de lister son contenu."],
String.raw`pwd ; ls -la ; cd /var/log
mkdir projet ; cp a b ; mv a b ; rm -r dossier
cat ; less ; tail -f /var/log/syslog
grep -i "erreur" fichier ; find /etc -name "*.conf"
sudo apt update && sudo apt install paquet
chmod 640 f ; chmod u+x script.sh
chown alice:compta f
systemctl status ssh ; journalctl -u ssh`,
["chmod 777 « pour que ça marche » : refusé en entreprise.",
 "rm -rf n'a pas de corbeille. Relire le chemin avant Entrée.",
 "Sur Debian récent, /var/log/syslog peut être absent : utiliser journalctl."],
[["Traduis rwxr-xr-- en octal.", "754."],
 ["Crée /srv/compta accessible en écriture au groupe compta uniquement.", "sudo groupadd compta ; sudo mkdir /srv/compta ; sudo chgrp compta /srv/compta ; sudo chmod 2770 /srv/compta"],
 ["Trouve les fichiers de plus de 10 Mo dans /var.", "sudo find /var -type f -size +10M"]],
[["chmod 640 donne au groupe :", "lecture seule", "lecture et écriture", "aucun droit", "4 = r."],
 ["Où se trouvent les fichiers de configuration ?", "/etc", "/var", "/bin", "/etc."],
 ["Quelle commande suit un journal en direct ?", "tail -f", "cat -n", "head", "-f = follow."],
 ["Changer le propriétaire d'un fichier :", "chown", "chmod", "passwd", "chmod change les droits."]],
{ nom: "Serveur de fichiers Linux de base", contexte: "Une Debian 13 en VM pour deux équipes.",
 taches: ["Installer Debian sans interface graphique", "Créer 2 groupes et 4 utilisateurs", "Créer des dossiers par équipe avec setgid", "Activer SSH par clé", "Écrire un script de sauvegarde avec tar et cron"],
 preuve: ["Script commenté sur GitHub", "Sortie de ls -l", "Test de restauration"] });

C("osi", 1, "Modèles OSI et TCP/IP, équipements réseau",
["OSI : 1 Physique, 2 Liaison, 3 Réseau, 4 Transport, 5 Session, 6 Présentation, 7 Application.",
 "TCP/IP : Accès réseau, Internet, Transport, Application.",
 "Hub (couche 1), switch (2, adresses MAC), routeur (3, adresses IP), pare-feu (3-4, voire 7).",
 "TCP : connexion fiable (SYN, SYN-ACK, ACK). UDP : rapide, sans garantie."],
String.raw`arp -a
tracert 8.8.8.8      (Windows)
traceroute 8.8.8.8   (Linux)
ss -tulpn`,
["Trame = couche 2, paquet = couche 3, segment = couche 4.",
 "Diagnostiquer de bas en haut : câble, IP, passerelle, DNS, service."],
[["À quelle couche : MAC, IP, port, HTTP ?", "2, 3, 4, 7."],
 ["Un site est inaccessible : donne ton ordre de tests.", "Lien, ipconfig, ping passerelle, ping IP externe, nslookup, port 443."]],
[["Un switch classique se base sur :", "l'adresse MAC", "l'adresse IP", "le numéro de port TCP", "Couche 2."],
 ["La couche 4 s'appelle :", "Transport", "Réseau", "Session", "TCP et UDP."],
 ["La poignée de main TCP est :", "SYN, SYN-ACK, ACK", "Discover, Offer, Ack", "ACK, SYN, FIN", "3 étapes."]],
{ nom: "Analyse d'une connexion web", contexte: "Un utilisateur dit « Internet est lent ».",
 taches: ["Capturer avec Wireshark une requête DNS puis TCP puis TLS", "Associer chaque trame aux couches OSI", "Rédiger une méthode de diagnostic en 7 étapes"],
 preuve: ["Captures annotées (sans données personnelles)", "Fiche de diagnostic"] });

C("ports", 1, "IP, DNS, ports et chiffrement",
["Ports : 21 FTP, 22 SSH/SFTP, 23 Telnet, 25 SMTP, 53 DNS, 67/68 DHCP, 80 HTTP, 88 Kerberos, 110 POP3, 123 NTP, 143 IMAP, 389 LDAP, 443 HTTPS, 445 SMB, 636 LDAPS, 3389 RDP.",
 "Symétrique (AES) : une clé partagée, rapide. Asymétrique (RSA, Ed25519) : clé publique et clé privée.",
 "Hachage (SHA-256) : empreinte à sens unique, ce n'est pas du chiffrement.",
 "HTTPS = HTTP + TLS avec un certificat."],
String.raw`ssh-keygen -t ed25519
ssh-copy-id user@serveur
sha256sum fichier
Test-NetConnection serveur -Port 443`,
["La clé privée ne quitte jamais votre machine et ne va jamais sur GitHub.",
 "Telnet et FTP envoient les mots de passe en clair."],
[["Quels ports ouvrir pour un serveur web administré à distance ?", "80 et 443, et 22 limité aux IP d'administration."],
 ["Différence entre chiffrer et hacher ?", "Le chiffrement se déchiffre avec une clé ; le hachage ne se renverse pas."]],
[["Port de RDP ?", "3389", "3306", "22", "Bureau à distance."],
 ["AES est un chiffrement :", "symétrique", "asymétrique", "de hachage", "Même clé des deux côtés."],
 ["Port de SMB ?", "445", "389", "110", "Partages Windows."],
 ["En SSH, on copie sur le serveur :", "la clé publique", "la clé privée", "les deux clés", "La privée reste chez vous."]],
{ nom: "Accès distant sécurisé", contexte: "Remplacer les connexions par mot de passe sur un serveur.",
 taches: ["Configurer SSH par clé", "Désactiver la connexion root et par mot de passe", "Vérifier les ports ouverts avec ss", "Garder une session ouverte pendant le test"],
 preuve: ["Extrait de sshd_config", "Liste des ports avant et après"] });

C("cisco", 1, "Cisco : VLAN, ACL, NAT",
["Modes : > utilisateur, # privilégié, (config)# configuration.",
 "VLAN : sépare des réseaux sur un même switch. Port access = un VLAN ; trunk (802.1Q) = plusieurs.",
 "Routage inter-VLAN : sous-interfaces (router-on-a-stick) ou switch de niveau 3.",
 "ACL lues de haut en bas, avec un « deny any » implicite à la fin.",
 "PAT (NAT overload) : de nombreuses IP privées derrière une IP publique."],
String.raw`enable
configure terminal
vlan 10
 name COMPTA
interface g0/1
 switchport mode access
 switchport access vlan 10
interface g0/24
 switchport mode trunk
! Routeur
interface g0/0
 no shutdown
interface g0/0.10
 encapsulation dot1Q 10
 ip address 192.168.10.1 255.255.255.0
 ip nat inside
interface g0/1
 ip address dhcp
 ip nat outside
 no shutdown
access-list 1 permit 192.168.0.0 0.0.255.255
ip nat inside source list 1 interface g0/1 overload
end
copy running-config startup-config`,
["Les ACL utilisent un masque inversé (wildcard) : /24 = 0.0.0.255.",
 "Oublier « permit ip any any » bloque tout le reste.",
 "Sans copy running-config startup-config, tout est perdu au redémarrage."],
[["Interdis au VLAN 20 le SSH vers le VLAN 10, autorise le reste.", "access-list 100 deny tcp 192.168.20.0 0.0.0.255 192.168.10.0 0.0.0.255 eq 22 ; access-list 100 permit ip any any ; puis sur g0/0.20 : ip access-group 100 in"],
 ["Quelles commandes vérifient VLAN, trunk et NAT ?", "show vlan brief ; show interfaces trunk ; show ip nat translations"]],
[["Un port trunk transporte :", "plusieurs VLAN étiquetés", "un seul VLAN", "uniquement le NAT", "Norme 802.1Q."],
 ["Wildcard d'un /24 :", "0.0.0.255", "255.255.255.0", "0.0.255.255", "Inverse du masque."],
 ["À la fin d'une ACL, il y a :", "un deny implicite", "un permit implicite", "rien", "Tout ce qui n'est pas permis est refusé."]],
{ nom: "Réseau segmenté de PME", contexte: "Packet Tracer : VLAN Compta, Commercial, IT et un accès Internet simulé.",
 taches: ["Créer 3 VLAN et le trunk", "Mettre en place le routage inter-VLAN", "Autoriser seulement l'IT à administrer en SSH", "Configurer le PAT", "Sauvegarder les configurations"],
 preuve: ["Fichier .pkt", "Matrice des flux", "Sorties show"] });

C("secu", 1, "Pare-feu, sécurité et configuration réseau",
["Principe du moindre privilège : tout fermer, puis ouvrir le nécessaire.",
 "DMZ : zone des serveurs exposés, séparée du réseau interne.",
 "Pare-feu à états : les réponses d'une connexion autorisée reviennent automatiquement.",
 "Socle : mises à jour, MFA, sauvegardes, journaux."],
String.raw`sudo ufw default deny incoming
sudo ufw allow 22/tcp      # AVANT enable
sudo ufw allow 80,443/tcp
sudo ufw enable
sudo ufw status numbered
# Windows
New-NetFirewallRule -DisplayName "Web" -Direction Inbound -Protocol TCP -LocalPort 80 -Action Allow`,
["Activer un pare-feu à distance sans autoriser SSH vous enferme dehors.",
 "Désactiver le pare-feu pour tester puis oublier de le réactiver."],
[["Autorise SSH uniquement depuis 192.168.99.0/24.", "sudo ufw allow from 192.168.99.0/24 to any port 22 proto tcp (et supprimer la règle SSH ouverte à tous)."],
 ["Que mettre en DMZ : serveur web public ou contrôleur de domaine ?", "Le serveur web. Jamais le contrôleur de domaine."]],
[["La politique entrante recommandée est :", "tout refuser par défaut", "tout autoriser", "autoriser le réseau public", "Moindre privilège."],
 ["Une DMZ sert à :", "isoler les services exposés", "accélérer le Wi-Fi", "stocker les sauvegardes", "Elle limite les dégâts."]],
{ nom: "Pare-feu de bordure avec pfSense ou OPNsense", contexte: "Sur Proxmox : WAN, LAN et DMZ.",
 taches: ["Créer les ponts réseau isolés", "Installer le pare-feu avec 3 interfaces", "Publier un serveur web de DMZ par NAT", "Bloquer DMZ vers LAN", "Exporter la configuration"],
 preuve: ["Schéma", "Tableau des règles", "Tests autorisés et bloqués"] });

C("adds", 2, "Active Directory : ADDS, OU, groupes, utilisateurs, RSAT",
["AD DS centralise comptes et droits. Le contrôleur de domaine a une IP fixe et héberge en général le DNS.",
 "OU = rangement et application de GPO ; groupe = attribution de droits.",
 "Méthode AGDLP : Comptes > groupes Globaux > groupes Domaine Local > Permissions.",
 "RSAT : administrer le serveur depuis un poste client (fonctionnalités facultatives)."],
String.raw`Rename-Computer SRV-DC01 -Restart
Install-WindowsFeature AD-Domain-Services -IncludeManagementTools
Install-ADDSForest -DomainName "corp.lan" -InstallDns
New-ADOrganizationalUnit -Name "Compta" -Path "DC=corp,DC=lan"
New-ADGroup -Name "GG_Compta" -GroupScope Global -Path "OU=Compta,DC=corp,DC=lan"
New-ADUser -Name "Alice Martin" -SamAccountName amartin -Path "OU=Compta,DC=corp,DC=lan" -AccountPassword (Read-Host -AsSecureString) -Enabled $true -ChangePasswordAtLogon $true
Add-ADGroupMember GG_Compta -Members amartin
# Sur le client Windows 10/11
Get-WindowsCapability -Online -Name Rsat.ActiveDirectory* | Add-WindowsCapability -Online`,
["Le DNS du client doit pointer vers le contrôleur de domaine, sinon la jonction échoue.",
 "On n'applique pas une GPO à un groupe par simple liaison : elle se lie à un site, un domaine ou une OU.",
 "Windows 10 n'est plus pris en charge depuis octobre 2025 : à garder pour le labo."],
[["Crée les OU Direction, Compta, IT avec une OU Utilisateurs chacune.", "New-ADOrganizationalUnit avec -Path vers l'OU parente."],
 ["Pourquoi GG_Compta puis DL_Compta_RW ?", "AGDLP : on change les membres sans retoucher les permissions NTFS."]],
[["Avant de joindre le domaine, le DNS du client pointe vers :", "le contrôleur de domaine", "8.8.8.8", "la box", "Le client trouve le domaine par DNS."],
 ["Dans AGDLP, les permissions se donnent aux groupes :", "de domaine local", "globaux", "universels", "DL = ressource."],
 ["Une GPO ne peut pas être liée directement à :", "un groupe", "une OU", "un domaine", "Les groupes servent au filtrage."]],
{ nom: "Annuaire de l'entreprise NovaTech", contexte: "40 employés, 4 services, domaine corp.lan.",
 taches: ["Installer le contrôleur de domaine", "Créer la structure OU", "Importer les comptes depuis un CSV", "Appliquer AGDLP", "Joindre un client et installer RSAT"],
 preuve: ["Capture de l'arborescence", "CSV fictif et script", "Connexion d'un utilisateur"] });

C("gpo", 2, "DHCP Windows, GPO et lecteur mappé",
["Un serveur DHCP du domaine doit être autorisé dans AD. Étendue, exclusions, réservations, options 003 (passerelle), 006 (DNS), 015 (domaine).",
 "Ordre des GPO : Local, Site, Domaine, OU (LSDOU). La dernière appliquée l'emporte, sauf « Appliqué ».",
 "Lecteur mappé : Configuration utilisateur > Préférences > Paramètres Windows > Mappages de lecteurs."],
String.raw`Install-WindowsFeature DHCP -IncludeManagementTools
Add-DhcpServerInDC
Add-DhcpServerv4Scope -Name LAN -StartRange 192.168.10.100 -EndRange 192.168.10.200 -SubnetMask 255.255.255.0
Set-DhcpServerv4OptionValue -ScopeId 192.168.10.0 -Router 192.168.10.1 -DnsServer 192.168.10.10 -DnsDomain corp.lan
gpupdate /force
gpresult /r`,
["Deux DHCP sur le même réseau (la box ou VMware NAT) : désactiver celui de VMware ou isoler le réseau.",
 "Une GPO utilisateur liée à une OU qui ne contient que des ordinateurs ne s'applique pas (sans traitement en boucle)."],
[["Crée une réservation DHCP pour une imprimante.", "Console DHCP > Réservations > adresse MAC + IP."],
 ["Mappe P: vers \\\\SRV\\Compta pour les membres de GG_Compta.", "Préférence de mappage + ciblage au niveau de l'élément sur le groupe."]],
[["Option DHCP pour la passerelle :", "003", "006", "015", "006 = DNS."],
 ["Quelle commande montre les GPO appliquées ?", "gpresult /r", "gpupdate /force", "netstat", "gpupdate actualise seulement."],
 ["Dernière GPO appliquée dans LSDOU :", "OU", "Site", "Domaine", "Elle l'emporte par défaut."]],
{ nom: "Postes configurés automatiquement", contexte: "Un poste neuf doit être utilisable sans réglage manuel.",
 taches: ["Créer l'étendue DHCP avec options", "GPO de mot de passe au niveau domaine", "GPO lecteur mappé par service", "GPO fond d'écran et restriction du panneau de configuration", "Vérifier avec gpresult"],
 preuve: ["Rapport gpresult /h", "Capture du bail DHCP"] });

C("ntfs", 2, "Partages, NTFS, stockage et sauvegarde Windows Server",
["Accès réseau : le résultat le plus restrictif entre droits de partage et droits NTFS.",
 "Un refus explicite l'emporte en général. Les droits sont hérités du dossier parent.",
 "Sauvegarde Windows Server : volumes, état du système, restauration testée.",
 "Règle 3-2-1 : 3 copies, 2 supports, 1 hors site."],
String.raw`New-Item D:\Partages\Compta -ItemType Directory
New-SmbShare -Name Compta -Path D:\Partages\Compta -ChangeAccess "Utilisateurs authentifiés"
icacls D:\Partages\Compta /inheritance:d
icacls D:\Partages\Compta /remove "Utilisateurs"
icacls D:\Partages\Compta /grant "CORP\DL_Compta_RW:(OI)(CI)M"
Install-WindowsFeature Windows-Server-Backup
wbadmin start backup -backupTarget:E: -include:D: -systemState -quiet`,
["Les noms de groupes intégrés changent avec la langue du serveur.",
 "Une sauvegarde jamais restaurée n'est pas une sauvegarde fiable.",
 "Un snapshot de VM ne remplace pas une sauvegarde."],
[["Partage en Lecture, NTFS en Modification : droit réseau effectif ?", "Lecture."],
 ["Supprime un fichier puis restaure-le.", "Windows Server Backup > Récupérer > Fichiers et dossiers."]],
[["Partage Contrôle total + NTFS Lecture donne par le réseau :", "Lecture", "Contrôle total", "Aucun accès", "Le plus restrictif."],
 ["3-2-1 signifie :", "3 copies, 2 supports, 1 hors site", "3 serveurs, 2 disques, 1 RAID", "3 jours, 2 semaines, 1 mois", "Règle de sauvegarde."],
 ["Sauvegarder l'état système d'un DC inclut :", "l'annuaire AD", "les fichiers des postes clients", "la configuration du switch", "NTDS et SYSVOL."]],
{ nom: "Serveur de fichiers avec plan de reprise", contexte: "La Compta a supprimé un dossier : il faut le récupérer.",
 taches: ["Ajouter des disques et créer un volume de données", "Créer les partages avec AGDLP", "Planifier la sauvegarde quotidienne", "Supprimer puis restaurer un dossier en chronométrant"],
 preuve: ["Matrice des droits", "Procédure de restauration", "Temps mesuré"] });

C("wds", 2, "WDS : déploiement par le réseau",
["WDS permet le démarrage PXE d'un poste pour installer Windows. Il s'appuie sur AD, DNS et DHCP.",
 "Image de démarrage (boot.wim) et image d'installation (install.wim).",
 "Sur Windows Server 2025, l'installation via le boot.wim du média n'est pas prise en charge. Pour le labo : Server 2022 + image Windows 10 (avertissement de dépréciation).",
 "Microsoft annonce la dépréciation du rôle WDS dans la version suivante de Windows Server : apprenez le principe, citez les alternatives."],
String.raw`Install-WindowsFeature WDS -IncludeManagementTools
# Puis console wdsmgmt.msc : configurer, ajouter boot.wim et install.wim
# Si DHCP est sur le même serveur :
wdsutil /Set-Server /UseDhcpPorts:No /DhcpOption60:Yes`,
["DHCP et WDS sur la même machine sans la configuration du port 67.",
 "Client PXE sur un autre VLAN sans relais (ip helper-address).",
 "Le mode UEFI ou BIOS de la VM doit correspondre à l'image."],
[["Que vérifier si le client n'obtient rien en PXE ?", "Même réseau, bail DHCP, service WDS démarré, ordre de boot."]],
[["PXE permet de :", "démarrer par le réseau", "chiffrer un disque", "sauvegarder AD", "Preboot eXecution Environment."],
 ["Pour un client sur un autre VLAN, on ajoute :", "un relais DHCP", "un second domaine", "un RAID", "ip helper-address."]],
{ nom: "Déploiement d'une salle de postes", contexte: "Installer des postes sans clé USB (labo isolé).",
 taches: ["Installer WDS sur Server 2022", "Ajouter les images", "Déployer une VM en PXE", "Documenter la migration possible vers une autre solution"],
 preuve: ["Captures du démarrage PXE", "Note sur les limites de WDS"] });

C("ps", 2, "PowerShell pour l'administrateur",
["Format Verbe-Nom. Les commandes transmettent des objets dans le pipeline.",
 "Aide : Get-Help, Get-Command, Get-Member.",
 "-WhatIf simule une action avant de l'exécuter."],
String.raw`Get-Service | Where-Object Status -eq 'Stopped'
Get-ADUser -Filter * | Select-Object Name, Enabled
Import-Csv .\users.csv | ForEach-Object {
  New-ADUser -Name $_.Nom -SamAccountName $_.Login -WhatIf
}
Get-Volume | Export-Csv volumes.csv -NoTypeInformation`,
["Écrire un mot de passe en clair dans un script publié sur GitHub.",
 "Lancer un script de masse sans -WhatIf."],
[["Liste les 5 processus qui consomment le plus de mémoire.", "Get-Process | Sort-Object WS -Descending | Select-Object -First 5"],
 ["Trouve les comptes AD désactivés.", "Search-ADAccount -AccountDisabled"]],
[["Que fait -WhatIf ?", "Simule sans modifier", "Force l'exécution", "Affiche l'aide", "Indispensable avant une action de masse."],
 ["Le pipeline PowerShell transmet :", "des objets", "uniquement du texte", "des fichiers", "D'où Select-Object."]],
{ nom: "Arrivée d'un employé en un script", contexte: "Les RH envoient un CSV chaque lundi.",
 taches: ["Lire et valider le CSV", "Créer compte, groupes et dossier personnel", "Gérer les doublons et les erreurs avec try/catch", "Produire un journal"],
 preuve: ["Script sur GitHub", "CSV fictif", "Exemple de journal"] });

C("apache", 2, "Serveur web Apache 2 et Virtual Hosts",
["Apache sert plusieurs sites sur une IP grâce aux Virtual Hosts (ServerName).",
 "Fichiers : /etc/apache2/sites-available, activés dans sites-enabled.",
 "Journaux : /var/log/apache2/."],
String.raw`sudo apt install apache2
sudo mkdir -p /var/www/intra
sudo nano /etc/apache2/sites-available/intra.conf
<VirtualHost *:80>
    ServerName intra.corp.lan
    DocumentRoot /var/www/intra
    ErrorLog ${"$"}{APACHE_LOG_DIR}/intra_error.log
</VirtualHost>
sudo a2ensite intra
sudo apache2ctl configtest
sudo systemctl reload apache2`,
["Oublier l'enregistrement DNS (ou le fichier hosts) pour le ServerName.",
 "Recharger sans configtest."],
[["Crée deux sites sur la même IP.", "Deux fichiers .conf avec des ServerName différents, puis a2ensite."],
 ["Erreur 403 : que vérifier ?", "Droits des dossiers, directive Require, présence d'un index, journal d'erreurs."]],
[["Activer un site :", "a2ensite", "a2enmod", "apt enable", "a2enmod active un module."],
 ["Les Virtual Hosts par nom se distinguent par :", "ServerName", "l'adresse MAC", "le nom du fichier", "L'en-tête Host."]],
{ nom: "Intranet et vitrine sur un même serveur", contexte: "Deux sites : intra.corp.lan et www.corp.lan.",
 taches: ["Installer Apache", "Créer 2 Virtual Hosts", "Ajouter les enregistrements DNS", "Ajouter HTTPS avec un certificat auto-signé", "Ouvrir seulement les ports utiles"],
 preuve: ["Fichiers .conf", "Captures des deux sites"] });

C("ftp", 2, "FTP avec vsFTPd",
["FTP : port 21 pour le contrôle ; en mode passif, une plage de ports pour les données.",
 "FTPS = FTP + TLS. SFTP est un autre protocole, basé sur SSH.",
 "chroot enferme l'utilisateur dans son dossier."],
String.raw`sudo apt install vsftpd
sudo nano /etc/vsftpd.conf
  anonymous_enable=NO
  local_enable=YES
  write_enable=YES
  chroot_local_user=YES
  user_sub_token=$USER
  local_root=/home/$USER/ftp     # ftp non inscriptible, sous-dossier inscriptible
  ssl_enable=YES                 # ajouter rsa_cert_file et rsa_private_key_file
  pasv_min_port=40000
  pasv_max_port=40100
sudo systemctl restart vsftpd`,
["Erreur 500 liée au chroot : la racine est inscriptible.",
 "Pare-feu sans la plage passive : connexion OK mais liste vide."],
[["Quels ports ouvrir pour ce serveur ?", "21/tcp et 40000-40100/tcp."]],
[["SFTP utilise :", "le port 22 (SSH)", "le port 21", "le port 443", "Ce n'est pas FTPS."],
 ["Que fait chroot_local_user=YES ?", "Enferme l'utilisateur dans son dossier", "Autorise les anonymes", "Active TLS", "Isolation."]],
{ nom: "Dépôt de fichiers pour prestataires", contexte: "Deux prestataires doivent déposer des fichiers sans voir ceux des autres.",
 taches: ["Installer vsftpd", "Créer les comptes isolés", "Activer TLS", "Configurer le pare-feu", "Tester avec FileZilla et lire les journaux"],
 preuve: ["Configuration anonymisée", "Test d'isolation"] });

C("cloud", 3, "Cloud computing : bases, hyperviseurs, déploiement",
["Le cloud computing, c'est <strong>louer</strong> de l'informatique par Internet et la payer selon l'usage. Comme l'électricité : on n'achète pas la centrale.",
 "Les 5 caractéristiques : libre-service à la demande, accès par le réseau, mutualisation des ressources, élasticité rapide, service mesuré.",
 "Une machine virtuelle (VM) est un ordinateur simulé. L'hyperviseur partage la vraie machine entre les VM. Type 1, sur le matériel : Proxmox VE, ESXi, Hyper-V. Type 2, sur un système : VMware Workstation, VirtualBox.",
 "4 modes de déploiement : <strong>public</strong> (ouvert à tous les clients), <strong>privé</strong> (une seule organisation), <strong>communautaire</strong> (plusieurs organisations aux besoins communs), <strong>hybride</strong> (au moins deux des précédents, reliés).",
 "Multicloud : utiliser plusieurs fournisseurs (AWS et Azure, par exemple). Ce n'est pas un des 4 modes."],
String.raw`systemd-detect-virt      (Linux : suis-je dans une VM ?)
systeminfo               (Windows : voir les informations Hyper-V)
qm list                  (Proxmox : lister les VM)`,
["Confondre hybride (public et privé reliés) et multicloud (plusieurs fournisseurs).",
 "Croire que le cloud est toujours moins cher : une ressource oubliée continue d'être facturée."],
[["Une banque garde les données clients chez elle et héberge son site chez AWS, les deux étant reliés. Quel mode ?", "Cloud hybride."],
 ["Plusieurs hôpitaux partagent une plateforme qui respecte les mêmes règles. Quel mode ?", "Cloud communautaire."],
 ["Cite les 5 caractéristiques avec tes mots.", "Je me sers seul ; accessible par le réseau ; ressources partagées entre clients ; capacité qui monte et descend ; consommation mesurée."]],
[["Proxmox VE est un hyperviseur :", "de type 1", "de type 2", "de conteneurs uniquement", "Il s'installe directement sur la machine."],
 ["Utiliser AWS et Azure en même temps, c'est :", "du multicloud", "un cloud privé", "un cloud communautaire", "Plusieurs fournisseurs."],
 ["Laquelle est une caractéristique du cloud ?", "Service mesuré", "Matériel acheté par le client", "Capacité fixe", "On paie ce qu'on consomme."],
 ["Un cloud réservé à une seule entreprise est :", "privé", "public", "communautaire", "Une seule organisation."]],
{ nom: "Choisir le cloud d'une PME", contexte: "Une PME a un vieux serveur, des données de paie sensibles et un site web très visité en décembre.",
 taches: ["Lister les besoins de l'entreprise", "Classer chaque application : interne ou cloud", "Choisir un mode de déploiement et le justifier", "Créer 2 VM sur Proxmox ou VMware pour simuler le serveur interne et le serveur web"],
 preuve: ["Note de décision d'une page", "Schéma"] });

C("services", 3, "Modèles de services et services d'un site web",
["<strong>IaaS</strong> : on loue la machine virtuelle, on gère le système (Amazon EC2). C'est un terrain viabilisé.",
 "<strong>PaaS</strong> : on apporte le code, la plateforme gère le serveur (Elastic Beanstalk). <strong>SaaS</strong> : on utilise le logiciel (Gmail, Microsoft 365).",
 "<strong>CaaS</strong> : on exécute des conteneurs (Amazon ECS, EKS). <strong>FaaS</strong> : une fonction s'exécute sur événement (AWS Lambda, 15 minutes au maximum). <strong>XaaS</strong> : tout « en tant que service ».",
 "Cinq services pour un même site : nom de domaine (Route 53), calcul (EC2), fichiers (S3), base de données (RDS), identité et accès (IAM).",
 "Serveur du site : la machine ou le service qui répond aux visiteurs. Serveur de l'entreprise : interne, pour les employés (comptes, fichiers).",
 "Choisir : plus on veut de contrôle, plus on va vers IaaS ; moins on veut administrer, plus on va vers SaaS."],
String.raw`aws sts get-caller-identity     (qui suis-je ?)
aws ec2 describe-instances      (mes machines)
aws s3 ls                       (mes compartiments)`,
["En IaaS, les mises à jour du système restent à ta charge.",
 "Serverless ne veut pas dire sans serveur : c'est le fournisseur qui le gère."],
[["Classe : Gmail, une VM EC2, AWS Lambda.", "SaaS, IaaS, FaaS."],
 ["Redimensionner une photo à chaque envoi : quel modèle ?", "FaaS : la fonction ne tourne que lorsqu'une photo arrive."],
 ["Décris le trajet d'un visiteur qui affiche une page avec une photo.", "DNS donne l'adresse, le serveur répond, lit la base de données et la photo est servie depuis le stockage objet, avec des droits contrôlés."]],
[["En IaaS, qui met à jour le système de la VM ?", "Le client", "Le fournisseur", "Personne", "Le fournisseur gère le matériel et l'hyperviseur."],
 ["Microsoft 365 est un exemple de :", "SaaS", "IaaS", "FaaS", "Logiciel prêt à l'emploi."],
 ["AWS Lambda correspond à :", "FaaS", "CaaS", "SaaS", "Des fonctions déclenchées par des événements."],
 ["CaaS sert à exécuter :", "des conteneurs", "des câbles réseau", "des boîtes mail", "Containers as a Service."],
 ["Quel service AWS gère les noms de domaine ?", "Route 53", "S3", "RDS", "Service DNS."]],
{ nom: "Un site, trois modèles", contexte: "Héberger le même petit site de trois manières et comparer.",
 taches: ["Version IaaS : Apache sur une VM", "Version CaaS : le même site dans un conteneur", "Version sans serveur : site statique (GitHub Pages)", "Comparer travail d'administration, coût et contrôle"],
 preuve: ["Tableau comparatif", "Captures des trois versions"] });

C("stockaws", 3, "Stockage cloud : trois formes, chaud et froid",
["Bloc (EBS) : le disque dur d'une VM. Fichier (EFS) : un dossier partagé. Objet (S3) : des fichiers avec leurs informations, rangés dans un compartiment.",
 "Stockage chaud : souvent lu, accès immédiat, plus cher à conserver. Froid : rarement lu, moins cher à conserver, mais la lecture coûte ou demande un délai.",
 "Classes S3 : Standard, Standard-IA, Glacier Instant Retrieval, Glacier Flexible Retrieval, Glacier Deep Archive.",
 "Cycle de vie d'un album photo : envoi en Standard ; après 30 jours en Standard-IA ; après 90 jours en Glacier ; suppression seulement selon la règle décidée."],
String.raw`aws s3 cp photo.jpg s3://MON-COMPARTIMENT/album/
aws s3 ls s3://MON-COMPARTIMENT/album/
aws s3api get-bucket-lifecycle-configuration --bucket MON-COMPARTIMENT`,
["Un compartiment rendu public par erreur expose toutes les données concernées.",
 "Les classes froides ont une durée minimale facturée : supprimer trop tôt ne fait pas économiser.",
 "La réplication n'est pas une sauvegarde : une suppression peut être répercutée."],
[["Où ranger : le disque système d'une VM, des photos, un dossier commun à 2 serveurs Linux ?", "Bloc, objet, fichier."],
 ["Une facture de 7 ans consultée presque jamais : chaud ou froid ?", "Froid (archive)."]],
[["S3 est un stockage :", "objet", "bloc", "en mémoire", "Des objets dans des compartiments."],
 ["Le disque d'une VM EC2 est un stockage :", "bloc", "objet", "de messagerie", "Amazon EBS."],
 ["Les photos rarement consultées vont en :", "stockage froid", "mémoire RAM", "stockage chaud", "Moins cher à conserver."],
 ["Une règle de cycle de vie sert à :", "déplacer ou supprimer les objets selon leur âge", "créer des utilisateurs", "ouvrir des ports", "Automatisation du rangement."]],
{ nom: "Cycle de vie d'un album photo", contexte: "Un photographe veut garder ses albums sans payer le prix fort.",
 taches: ["Dessiner les étapes chaud, tiède, froid, suppression", "Écrire la règle de cycle de vie", "Bloquer l'accès public", "Estimer le coût avec AWS Pricing Calculator"],
 preuve: ["Schéma du cycle de vie", "Estimation de coût"] });

C("haz", 3, "Régions, zones, scalabilité et pannes",
["Région : une zone géographique (Paris : eu-west-3). Zone de disponibilité : un ou plusieurs centres de données isolés dans la région.",
 "Scalabilité : pouvoir grandir. Verticale : une machine plus grosse. Horizontale : plus de machines.",
 "Élasticité : ajouter ET retirer automatiquement selon la demande. Auto Scaling le fait avec un minimum, un souhaité et un maximum.",
 "Résilience : 2 VM dans 2 zones derrière un répartiteur de charge. Si une zone tombe, l'autre continue de répondre.",
 "La base de données et les fichiers doivent aussi survivre : RDS Multi-AZ, S3. Un disque EBS reste dans une seule zone."],
String.raw`aws ec2 describe-availability-zones --region eu-west-3
aws autoscaling describe-auto-scaling-groups`,
["Deux VM dans la même zone ne protègent pas d'une panne de zone.",
 "Plusieurs zones ne protègent pas d'une suppression par erreur : il faut des sauvegardes.",
 "Auto Scaling sans maximum raisonnable peut faire grimper la facture."],
[["La zone A tombe en panne : que se passe-t-il avec 2 VM réparties et un répartiteur ?", "Le répartiteur envoie tout vers la zone B ; Auto Scaling recrée de la capacité. Il faut que la VM restante tienne la charge en attendant."],
 ["Passer de 4 Go à 16 Go de RAM : quelle scalabilité ?", "Verticale."]],
[["Ajouter des serveurs, c'est la scalabilité :", "horizontale", "verticale", "froide", "Plus de machines."],
 ["L'élasticité permet :", "d'ajouter et retirer selon la demande", "de chiffrer les disques", "de changer de nom de domaine", "La capacité suit la charge."],
 ["Pour survivre à la panne d'une zone, on met les VM :", "dans au moins deux zones", "sur le même hôte", "dans la même zone", "Isolation des pannes."],
 ["eu-west-3 désigne :", "la région de Paris", "une machine virtuelle", "un compartiment", "Région AWS."]],
{ nom: "Répartir les VM entre deux zones", contexte: "Le site de l'entreprise ne doit plus tomber avec un seul serveur.",
 taches: ["Dessiner l'architecture avec 2 zones", "Simuler 2 serveurs web et un répartiteur en VM", "Éteindre un serveur et vérifier que le site répond", "Rédiger le rapport de panne"],
 preuve: ["Schéma", "Capture avant et après la panne"] });

C("secaws", 3, "Identité, protection des données et facture AWS",
["IAM : utilisateurs, groupes, rôles et politiques. Moindre privilège. MFA sur le compte racine, qu'on n'utilise pas au quotidien.",
 "Responsabilité partagée : AWS protège l'infrastructure ; le client protège ses données, ses accès et sa configuration (et le système s'il utilise une VM).",
 "Protéger les données : chiffrement au repos et en transit, sauvegardes, versions, droits limités.",
 "Lire une facture : service, région, quantité (heures, Go par mois, requêtes, transfert sortant), montant. Outils : Billing and Cost Management, Cost Explorer, Budgets.",
 "Avant tout exercice réel : vérifier les conditions de l'offre gratuite, créer une alerte de budget, supprimer les ressources après."],
String.raw`aws iam list-users
aws s3api get-public-access-block --bucket MON-COMPARTIMENT
aws budgets describe-budgets --account-id 123456789012`,
["Une clé d'accès publiée sur GitHub peut être exploitée en quelques minutes.",
 "Une VM arrêtée coûte encore : ses disques restent facturés.",
 "Une alerte de budget prévient, elle ne coupe pas les services."],
[["Facture fictive : VM 720 h à 0,01 $, disque 30 Go à 0,10 $ le Go par mois. Total ?", "7,20 $ + 3,00 $ = 10,20 $ (tarifs inventés pour l'exercice)."],
 ["Un stagiaire doit seulement lire un compartiment : quels droits ?", "Une politique en lecture seule limitée à ce compartiment."]],
[["Sur le compte racine, on active :", "le MFA", "un partage public", "Telnet", "Double authentification."],
 ["Qui configure les droits d'accès aux données ?", "Le client", "AWS seul", "Le fournisseur Internet", "Responsabilité partagée."],
 ["Pour être prévenu d'une dépense trop élevée :", "AWS Budgets", "Route 53", "EBS", "Alertes de budget."],
 ["Une VM EC2 arrêtée :", "peut encore coûter (disques)", "ne coûte jamais rien", "est supprimée", "Le stockage reste."]],
{ nom: "Audit d'un compte cloud", contexte: "La direction trouve la facture trop élevée et veut savoir qui a accès.",
 taches: ["Analyser une facture fictive ligne par ligne", "Repérer les ressources inutiles", "Définir les groupes et les droits IAM", "Créer une alerte de budget (ou en décrire les étapes)"],
 preuve: ["Rapport d'audit", "Matrice des accès"] });

const FINAL = { nom: "Projet final : l'infrastructure NovaTech", contexte: "Tout assembler sur Proxmox ou VMware.",
 taches: ["Pare-feu avec WAN, LAN et DMZ", "Contrôleur de domaine, DNS et DHCP", "Serveur de fichiers, GPO et sauvegarde", "Apache et vsftpd en DMZ", "Simuler 3 pannes et rédiger les rapports d'incident"],
 preuve: ["Dossier d'architecture", "Plan d'adressage", "Vidéo de démonstration de 3 minutes"] };

const TICKETS = [
["« Je n'ai plus Internet » : le PC a l'adresse 169.254.3.4.", "Vérifier câble et VLAN du port, service DHCP, étendue pleine, puis ipconfig /renew."],
["Le ping 8.8.8.8 marche mais aucun site ne s'ouvre.", "Problème DNS : ipconfig /all, nslookup, serveur DNS configuré, service DNS."],
["Un utilisateur ne voit pas le lecteur P:.", "gpresult /r, OU du compte, appartenance au groupe (rouvrir la session), ciblage, accès \\\\serveur\\partage."],
["« Accès refusé » sur un partage alors que l'utilisateur est dans le bon groupe.", "Fermer et rouvrir la session (jeton), droits de partage et NTFS, refus explicite, onglet Accès effectif."],
["La jonction au domaine échoue.", "DNS du client vers le DC, résolution de corp.lan, heure synchronisée (Kerberos : 5 min), réseau."],
["Apache ne redémarre pas après modification.", "apache2ctl configtest, journalctl -u apache2, port 80 déjà pris (ss -tulpn)."],
["Le site ne répond plus depuis qu'un centre de données est en panne.", "Vérifier l'état du fournisseur, le répartiteur, les cibles saines, la présence d'une VM et d'une base dans une autre zone, puis documenter."],
["La facture AWS a doublé ce mois-ci.", "Cost Explorer par service et région, ressources oubliées, transfert sortant, maximum d'Auto Scaling, puis vérifier qu'aucune clé n'a fuité."],
["Les photos d'un compartiment sont visibles par tout le monde.", "Activer le blocage de l'accès public, relire la politique, vérifier les journaux d'accès et prévenir le responsable de la sécurité."]];
