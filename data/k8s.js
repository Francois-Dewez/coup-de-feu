DATA.push(
{id:"cluster",ch:11,b:"Kubernetes",nom:"Cluster et architecture",lab:"apply",idee:"Tu dis ce que tu veux, et Kubernetes travaille sans arrêt pour que ce soit vrai.",
image:["Le chef de salle","Tu dis : « Je veux toujours trois serveurs en salle. » Tu ne dis pas qui, ni où. Si l’un s’en va, le chef de salle en appelle un autre, sans te déranger. Tu décris le résultat, il s’occupe du comment."],
points:["État souhaité + réconciliation : des contrôleurs comparent ce qui est demandé et ce qui existe, puis corrigent.","Impératif : demander une action (kubectl run). Déclaratif : décrire un résultat (kubectl apply), dans un fichier versionné.","Cluster : l’ensemble. Node : une machine. Pod : la plus petite unité, un ou plusieurs conteneurs qui partagent une IP.","Control Plane : API server (l’unique entrée), etcd (la mémoire), Scheduler (choisit le nœud), Controller Manager (corrige les écarts).","Sur chaque nœud : kubelet (l’agent), runtime (lance les conteneurs), kube-proxy (réseau des Services).","etcd : 3 membres supportent la perte d’un, 2 n’en supportent aucune.","Kind : un cluster local dont les nœuds sont des conteneurs Docker."],
piege:"Le Scheduler choisit le nœud, mais ne démarre rien. C’est le kubelet qui fait lancer le conteneur.",
q:[
{t:"qcm",q:"Quel composant est le seul à qui parle kubectl ?",o:["L’API server","etcd","Le Scheduler","Le kubelet"],e:"Tout passe par lui. Les autres composants l’observent aussi, chacun de leur côté."},
{t:"qcm",q:"Un Deployment demande 3 Pods. L’un disparaît. Que se passe-t-il ?",o:["Un contrôleur voit l’écart et en fait créer un nouveau","Le même Pod redémarre, avec le même nom et la même adresse","Les deux autres sont arrêtés, puis tout repart","Rien, tant que personne ne relance kubectl apply"],e:"Le nouveau Pod a un autre nom, et peut-être un autre nœud. On veut trois Pods, pas trois Pods précis."},
{t:"qcm",q:"Que garde etcd ?",o:["L’état du cluster : les objets et leur définition","Les fichiers enregistrés par ton application","Les images Docker utilisées par les nœuds","Les logs de tous les conteneurs"],e:"C’est la mémoire de Kubernetes, pas celle de ton application. À sauvegarder précieusement."},
{t:"qcm",q:"kubectl apply répond « configured ». Que sais-tu ?",o:["L’API a accepté ta demande, rien de plus","Tous les Pods tournent et répondent","Le Scheduler a déjà choisi les nœuds","L’image a été téléchargée sur chaque nœud"],e:"La suite se fait en arrière-plan. Vérifie avec kubectl get pods."},
{t:"qcm",q:"Un cluster etcd a 2 membres. L’un tombe. Que se passe-t-il ?",o:["Plus de majorité, donc plus d’écriture","L’autre prend le relais, sans aucun effet","Kubernetes crée tout de suite un deuxième membre","Les Pods sont tous supprimés"],e:"Il faut plus de la moitié des membres : 2 sur 2. Avec 3 membres, 2 suffisent, donc on peut en perdre un."},
{t:"qcm",q:"Pourquoi l’approche déclarative est-elle préférée pour déployer ?",o:["Le fichier versionné dit ce qu’on veut, et on peut le rejouer","Elle est plus rapide à taper qu’une commande","Elle évite de passer par l’API server","Elle rend l’application résistante aux pannes sans autre effort"],e:"Une commande tapée à la main ne laisse pas de trace. Le manifeste, si."},
{t:"qcm",q:"Deux conteneurs sont dans le même Pod. Que partagent-ils ?",o:["L’adresse IP et le nœud","Rien : chaque conteneur est isolé","L’image et la version","Le nom, mais pas la machine"],e:"Ils sont toujours placés ensemble. Un Pod ne s’étale jamais sur deux nœuds."},
{t:"qcm",q:"Avec Kind, tu tapes docker ps et tu vois un conteneur devops-control-plane. C’est quoi ?",o:["Un nœud du cluster","Un Pod de ton application","Le client kubectl","Une sauvegarde d’etcd"],e:"Kind fait jouer aux conteneurs Docker le rôle de machines. Tes Pods tournent à l’intérieur."},
{t:"ordre",q:"Remets la suite d’un kubectl apply dans l’ordre",o:["L’API server vérifie qui demande, et ses droits","L’objet Deployment est enregistré dans etcd","Les contrôleurs créent le ReplicaSet, puis les Pods","Le Scheduler choisit un nœud","Le kubelet fait lancer le conteneur"],e:"Vérifier, noter, créer, placer, lancer. Chacun réagit de lui-même en observant l’API."},
{t:"relie",q:"Relie chaque composant à son métier",p:[["API server","L’unique porte d’entrée"],["etcd","La mémoire du cluster"],["Scheduler","Choisit le nœud"],["Controller Manager","Corrige les écarts"],["kubelet","L’agent de chaque nœud"]],e:"Si tu les racontes comme une équipe de restaurant, tu ne les oublies plus."},
{t:"tri",q:"Control Plane ou nœud ?",c:["Control Plane","Chaque nœud"],i:[["API server",0],["kubelet",1],["etcd",0],["Runtime (containerd)",1],["Scheduler",0],["kube-proxy",1]],e:"D’un côté on décide, de l’autre on exécute."},
{t:"tri",q:"Impératif ou déclaratif ?",c:["Impératif","Déclaratif"],i:[["kubectl run demo --image=nginx",0],["kubectl apply -f pod.yaml",1],["Un manifeste dans Git",1],["kubectl delete pod demo",0]],e:"Donner un ordre, ou décrire le résultat voulu."},
{t:"carte",q:"Qu’est-ce que la boucle de réconciliation ?",r:"Un contrôleur lit l’état souhaité, observe l’état réel, et agit pour réduire l’écart. Puis il recommence, sans arrêt."},
{t:"carte",q:"CoreDNS et kube-proxy : qui fait quoi ?",r:"CoreDNS donne l’adresse à partir du nom d’un Service. kube-proxy règle le réseau pour que cette adresse mène à un Pod disponible."},
{t:"carte",q:"Pourquoi ne voit-on pas le kubelet dans kubectl get pods -A ?",r:"Ce n’est pas un Pod : c’est un programme qui tourne directement sur le nœud. C’est lui qui lance les Pods."},
{t:"carte",q:"Kubernetes rend-il une application résistante aux pannes ?",r:"Pas tout seul. Il faut prévoir plusieurs copies, des tests de santé, des ressources et un stockage adaptés."},
{t:"expl",gm:1,q:"Explique Kubernetes à ta grand-mère.",m:"Imagine un grand restaurant. Tu dis au chef de salle : « Ce soir, je veux toujours trois serveurs. » Tu ne choisis pas lesquels. S’il y en a un qui tombe malade, le chef de salle en appelle un autre tout de suite, sans te demander. S’il y a plus de clients, tu dis « maintenant cinq », et il s’organise. Kubernetes fait ça avec des programmes : on lui dit combien on en veut, et il surveille tout le temps pour que ce soit vrai.",idees:["On dit ce qu’on veut, pas comment","Il surveille sans arrêt","Il remplace ce qui tombe","On peut changer le nombre","Une image du quotidien"]},
{t:"expl",q:"Raconte ce qui se passe quand on tape kubectl apply -f deployment.yaml.",m:"kubectl lit le fichier et envoie la demande à l’API server. Celui-ci vérifie qui demande et s’il en a le droit, valide l’objet et l’enregistre dans etcd. kubectl reçoit déjà sa réponse. Ensuite, un contrôleur voit le Deployment et crée un ReplicaSet, puis un autre crée les Pods qui manquent. Le Scheduler choisit un nœud pour chaque Pod. Le kubelet de ce nœud voit qu’un Pod lui est attribué et demande au runtime de lancer le conteneur. Enfin, il rapporte l’état à l’API server.",idees:["Tout passe par l’API server","Identité et droits vérifiés","Enregistré dans etcd","Contrôleurs → ReplicaSet → Pods","Scheduler choisit, kubelet lance"]},
{t:"expl",q:"Docker Compose lance déjà plusieurs conteneurs. Pourquoi a-t-on besoin de Kubernetes ?",m:"Compose est parfait pour lancer une application sur une seule machine, par exemple pour développer. Mais une application importante tourne sur plusieurs machines. Il faut alors placer les conteneurs, les remplacer quand ils tombent, changer leur nombre et leur donner une adresse stable. Kubernetes fait ce travail sur un ensemble de machines : on décrit l’état voulu, et il le maintient. En échange, il est plus complexe : inutile pour un petit projet.",idees:["Compose : une seule machine","Kubernetes : plusieurs machines","Remplace ce qui tombe","Change le nombre de copies","Plus complexe, pas toujours utile"],plus:"Le cours présente les deux outils séparément. La comparaison vient de moi."}],
enq:{titre:"Qui a remplacé le serveur ?",role:"Le nouveau chef de salle",intro:"Un vendredi soir, un Pod du site tombe. Trois secondes plus tard, un autre tourne à sa place. Le patron veut comprendre qui a fait quoi.",et:[
{s:"Le Deployment demande 3 Pods. Il n’en reste que 2.",q:"Qui s’en aperçoit ?",o:[["Le contrôleur du ReplicaSet",1,"Il compare sans arrêt : 3 demandés, 2 présents. Il en manque un."],["Le Scheduler du Control Plane",0,"Il ne s’occupe que des Pods qui existent et n’ont pas encore de nœud."],["etcd, qui garde l’état du cluster",0,"etcd note tout, mais ne réagit à rien. C’est un carnet."]]},
{s:"Un nouvel objet Pod vient d’être créé.",q:"Où va-t-il tourner, et qui décide ?",o:[["Le Scheduler choisit un nœud adapté",1,"Il note son choix par l’API, et son travail s’arrête là."],["Toujours sur le même nœud que l’ancien",0,"Ce nœud est peut-être plein, ou en panne."],["Le Service choisit le nœud",0,"Le Service donne une adresse stable, il ne place personne."]]},
{s:"Le Pod est attribué au nœud B.",q:"Qui démarre le conteneur ?",o:[["Le kubelet du nœud B, avec le runtime",1,"Il surveillait l’API et a vu qu’un Pod était pour lui."],["L’API server, qui se connecte au nœud",0,"Il ne lance rien. Chacun vient lire chez lui."],["kubectl, depuis ton ordinateur",0,"Ton ordinateur est peut-être éteint, et c’est très bien ainsi."]]},
{s:"Le nouveau Pod a une autre adresse IP. Pourtant, les clients n’ont rien vu.",q:"Grâce à quoi ?",o:[["Le Service : une adresse stable devant des Pods qui changent",1,"Les clients parlent au Service, jamais directement à un Pod."],["Kubernetes a redonné l’ancienne adresse au nouveau Pod",0,"L’adresse d’un Pod part avec lui."],["Les clients ont actualisé la page au bon moment",0,"Trois mille clients synchronisés, ce serait beau."]]}],
fin:"Le contrôleur remarque, le Scheduler place, le kubelet lance, le Service cache le changement. Personne n’a été réveillé."}},

{id:"kubectl",ch:12,b:"Kubernetes",nom:"kubectl et manifestes",lab:"pods",idee:"On décrit ce qu’on veut dans un fichier, on l’applique, et on regarde avant de toucher.",
image:["La fiche de poste","Le manifeste est une fiche : quel poste (kind), quel nom (metadata), ce qu’on attend (spec). Le chef de salle remplit lui-même la case « situation actuelle » (status) : tu n’y touches jamais."],
points:["Un manifeste : apiVersion, kind, metadata, spec. Le status est écrit par Kubernetes.","Pod seul : éphémère, pas remplacé s’il est supprimé. Deployment : garde N copies et met à jour en douceur. Service : adresse stable vers les Pods choisis par labels.","Valider d’abord : apply --dry-run=client, diff, puis apply.","Diagnostiquer : get, describe, get events, logs. On ne supprime pas en premier.","Pending : pas de nœud possible. ImagePullBackOff : nom, tag ou accès de l’image.","Authentification : qui es-tu ? Autorisation RBAC : qu’as-tu le droit de faire ?","Un kubeconfig est un secret. Avant de supprimer : kubectl config current-context."],
piege:"Supprimer un namespace supprime tout ce qu’il contient.",
q:[
{t:"qcm",q:"Tu supprimes un Pod créé avec kubectl run. Que se passe-t-il ?",o:["Il disparaît, et rien ne le remplace","Kubernetes en recrée un tout de suite","Il est mis en pause jusqu’au prochain apply","Son nœud redémarre pour libérer la place"],e:"Personne n’a demandé « toujours un Pod ». C’est le rôle du Deployment."},
{t:"qcm",q:"Que cherches-tu en premier ?",f:`$ kubectl get pods -n lab
NAME       READY  STATUS
api-7d9f   0/1    ImagePullBackOff`,o:["Le nom, le tag ou l’accès à l’image","Une erreur dans le code de l’application","Un manque de mémoire sur les nœuds","Un Service mal configuré"],e:"L’image n’a pas pu être téléchargée : le code n’a même pas démarré. kubectl describe donne le détail."},
{t:"qcm",q:"Un Pod reste en Pending. Cause la plus probable ?",o:["Aucun nœud ne peut l’accueillir","L’application a planté au démarrage","Le port est déjà utilisé par un autre Service","Le manifeste contient une erreur de syntaxe"],e:"Le Scheduler ne trouve pas de place. Une erreur de syntaxe aurait été refusée par apply, avant même la création du Pod."},
{t:"qcm",q:"Pourquoi passer par un Service plutôt que par l’adresse d’un Pod ?",o:["L’adresse d’un Pod change à chaque remplacement","Un Pod n’a pas d’adresse IP","Le Service chiffre les échanges entre Pods","Le Service redémarre les Pods qui ne répondent pas"],e:"Le Service retrouve ses Pods grâce à leurs labels, quels que soient leurs noms."},
{t:"qcm",q:"Quelle différence entre authentification et RBAC ?",o:["L’authentification dit qui tu es, RBAC ce que tu as le droit de faire","L’authentification vaut pour les humains, RBAC pour les Pods","L’authentification protège le cluster, RBAC protège les images","L’authentification se fait une fois, RBAC à chaque connexion"],e:"Montrer sa carte à l’entrée, puis avoir ou non la clé de la cave."},
{t:"qcm",q:"Tu vas taper kubectl delete namespace lab. Que vérifies-tu avant ?",o:["Le contexte : suis-je sur le bon cluster ?","Que le namespace est vide, sinon la commande échoue","Que tous les Pods sont arrêtés","Que le Scheduler ne travaille pas"],e:"kubectl config current-context. Et souviens-toi : la commande n’échoue pas si le namespace est plein, elle efface tout."},
{t:"qcm",q:"À quoi sert kubectl diff -f app.yaml ?",o:["À voir ce qui changerait, sans rien appliquer","À comparer deux fichiers sur ton ordinateur","À annuler le dernier apply","À lister les Pods différents du manifeste"],e:"On relit avant d’appliquer, comme git diff --staged avant un commit."},
{t:"tri",q:"Pod, Deployment ou Service ?",c:["Pod","Deployment","Service"],i:[["Garde toujours trois copies",1],["Adresse réseau stable",2],["La plus petite unité",0],["Mise à jour progressive",1],["Choisit ses cibles par labels, pour le réseau",2]],e:"Le Pod travaille, le Deployment maintient, le Service donne l’adresse."},
{t:"relie",q:"Relie la commande à son usage",p:[["kubectl get","Lister"],["kubectl describe","Détails et événements"],["kubectl logs","Ce que dit l’application"],["kubectl exec","Agir dans le conteneur"],["kubectl explain","Documentation d’un champ"]],e:"Dans l’ordre : le résumé, les détails, puis les logs."},
{t:"ordre",q:"Remets une mise en place prudente dans l’ordre",o:["Vérifier le contexte","kubectl apply --dry-run=client","kubectl diff","kubectl apply","kubectl get pods"],e:"Le bon cluster, le bon fichier, le bon changement. Ensuite seulement, on applique."},
{t:"trou",q:"Complète ce manifeste de Pod",f:`apiVersion: v1
{0}: Pod
{1}:
  name: nginx
  labels:
    app: nginx
{2}:
  {3}:
    - name: nginx
      image: nginx:1.27-alpine`,b:[["kind","type","object"],["metadata","status","labels"],["spec","status","config"],["containers","services","images"]],e:"Quoi, comment il s’appelle, ce qu’on veut. Le status, lui, est rempli par Kubernetes."},
{t:"bug",q:"Le Service existe, mais n’envoie personne nulle part. Touche la ligne fautive.",l:["kind: Deployment","metadata: { name: api }","spec:","  template:","    metadata:","      labels: { app: api }","---","kind: Service","metadata: { name: api }","spec:","  selector: { app: backend }","  ports: [{ port: 8000 }]"],b:10,e:"Le Service cherche app: backend, mais les Pods portent app: api. Le nom n’y change rien : seuls les labels comptent.",plus:"Extrait raccourci. Le cours explique les labels, mais ne montre pas ce YAML en entier."},
{t:"bug",q:"Kubernetes refuse ce manifeste de Pod. Touche la ligne fautive.",l:["apiVersion: v1","kind: Pod","metadata:","  name: api","spec:","  container:","    - name: api","      image: registry.example.com/api:1.0.0"],b:5,e:"Le champ s’appelle containers, au pluriel : un Pod peut en avoir plusieurs."},
{t:"cmd",q:"Applique le fichier app.yaml au cluster",a:[/^kubectl apply (-f|--filename)[ =](\.\/)?app\.yaml$/],m:"kubectl apply -f app.yaml",e:"-f comme file. On peut relancer la commande autant de fois qu’on veut."},
{t:"cmd",q:"Affiche les détails et les événements du Pod « api », dans le namespace lab",a:[/^kubectl describe (pods?|po)[ \/]api (-n|--namespace)[ =]?lab$/,/^kubectl (-n|--namespace)[ =]?lab describe (pods?|po)[ \/]api$/,/^kubectl describe (-n|--namespace)[ =]?lab (pods?|po)[ \/]api$/],m:"kubectl describe pod api -n lab",e:"Les événements, tout en bas, disent presque toujours ce qui coince."},
{t:"carte",q:"Que contient un contexte kubectl ?",r:"Un cluster, une identité et un namespace par défaut. Il est rangé dans le kubeconfig, un fichier à traiter comme un secret."},
{t:"carte",q:"Qu’est-ce qu’une CRD ?",r:"Un nouveau type d’objet ajouté à l’API de Kubernetes. Seule, elle ne fait rien : il faut un contrôleur pour lui donner vie."},
{t:"carte",q:"À quoi sert kubectl port-forward ?",r:"À ouvrir un passage temporaire entre un port de ta machine et un Pod, pour tester. Ce n’est pas une façon de publier un site."},
{t:"ecr",q:"Écris de mémoire un Deployment « api » avec 3 copies de l’image registry.example.com/api:1.0.0, sur le port 8000.",m:`apiVersion: apps/v1
kind: Deployment
metadata:
  name: api
spec:
  replicas: 3
  selector:
    matchLabels:
      app: api
  template:
    metadata:
      labels:
        app: api
    spec:
      containers:
        - name: api
          image: registry.example.com/api:1.0.0
          ports:
            - containerPort: 8000`,v:[["apiVersion: apps/v1 et kind: Deployment",/(?=[\s\S]*apiVersion:\s*apps\/v1)(?=[\s\S]*kind:\s*Deployment)/],["replicas: 3",/replicas:\s*3\b/],["un selector avec matchLabels",/selector:\s*\n\s+matchLabels:/],["un template avec les mêmes labels",/matchLabels:\s*\n\s+([\w.\/-]+:\s*[\w-]+)[\s\S]*template:[\s\S]*labels:\s*\n\s+\1/],["le conteneur avec son image et son port",/containers:[\s\S]*image:\s*\S+api:1\.0\.0[\s\S]*containerPort:\s*8000/]],plus:"Le cours demande ce fichier dans le labo, mais ne l’écrit pas en entier. C’est la forme standard de Kubernetes."},
{t:"expl",gm:1,q:"Explique à quoi sert un Service Kubernetes, sans jargon.",m:"Dans un restaurant, tu ne téléphones pas à un serveur précis : il est peut-être en congé. Tu appelles le numéro du restaurant, et quelqu’un de disponible te répond. Le numéro ne change jamais, même si l’équipe change tous les jours. Un Service, c’est ce numéro : les programmes derrière peuvent être remplacés, l’adresse reste la même.",idees:["Une adresse qui ne change pas","Derrière, les programmes changent","Quelqu’un de disponible répond","Une image du quotidien"]},
{t:"expl",q:"Un Pod ne démarre pas. Explique ta méthode, étape par étape.",m:"Je commence par vérifier le contexte et le namespace, pour regarder au bon endroit. Puis kubectl get pods donne l’état. Pending : pas de nœud disponible. ImagePullBackOff : problème de nom, de tag ou d’accès à l’image. Ensuite, kubectl describe pod montre les événements, qui donnent souvent la cause. Si le conteneur a démarré puis s’est arrêté, je lis kubectl logs. Je corrige le manifeste et je l’applique. Je ne supprime pas le Pod en premier : je perdrais les indices.",idees:["Vérifier le contexte et le namespace","get pods pour l’état","describe et les événements","logs si le conteneur a démarré","Ne pas supprimer d’abord"]},
{t:"expl",q:"Pourquoi ne lance-t-on presque jamais un Pod tout seul en production ?",m:"Un Pod seul est éphémère : s’il est supprimé, ou si sa machine tombe, rien ne le remplace. On utilise un Deployment, qui garde toujours le nombre de copies demandé et remplace les versions petit à petit. Et comme chaque nouveau Pod a une nouvelle adresse, on place devant un Service, qui donne une adresse stable.",idees:["Un Pod seul n’est pas remplacé","Deployment = nombre de copies garanti","Mise à jour progressive","L’adresse d’un Pod change","Service = adresse stable"]}],
enq:{titre:"Zéro sur un",role:"L’ingénieur d’astreinte",intro:"Tu viens d’appliquer la nouvelle version de l’API. kubectl get pods affiche 0/1. Le patron regarde par-dessus ton épaule.",et:[
{s:"STATUS : ImagePullBackOff.",q:"Ton premier geste ?",o:[["kubectl describe pod, et lire les événements",1,"« manifest for api:1.0.O not found ». Un O à la place du zéro !"],["Supprimer le Pod pour qu’il se recrée",0,"Le Deployment en recrée un, avec exactement la même erreur."],["kubectl logs, pour lire l’erreur de l’application",0,"Vide : l’image n’est pas là, donc rien n’a jamais démarré."]]},
{s:"Tu sais que le tag est faux.",q:"Où le corriges-tu ?",o:[["Dans le manifeste versionné, puis kubectl apply",1,"Le fichier reste la vérité. La correction est tracée."],["Directement dans le cluster, sans toucher au fichier",0,"Au prochain apply, l’erreur reviendrait."],["En renommant l’image dans le registry avec un O",0,"Tu changes le monde pour garder ta faute de frappe."]]},
{s:"L’image arrive. Mais l’un des trois Pods reste en Pending.",q:"Que cherches-tu ?",o:[["Un manque de ressources",1,"« Insufficient memory ». Les nœuds sont pleins : deux Pods passent, pas trois."],["Une erreur dans le code",0,"Les deux autres Pods tournent avec le même code."],["Un problème de Service",0,"Le Service arrive après. Ce Pod n’a même pas de machine."]]},
{s:"Tout tourne. Il reste un namespace « test-vieux » à nettoyer.",q:"Que fais-tu avant de supprimer ?",o:[["Vérifier le contexte et le contenu",1,"Il contenait encore la base d’une collègue. Ouf."],["Rien : un namespace qui n’est pas vide refuse d’être supprimé",0,"Faux, et dangereux : il emporte tout avec lui."],["Supprimer avec --all-namespaces, pour être sûr",0,"Le patron vient de s’évanouir."]]}],
fin:"Regarder, comprendre, corriger le fichier, appliquer. Et toujours vérifier où l’on est avant de supprimer."}}
);

// Mots techniques : le mot, comment le repérer, et comment le dire simplement.
const JARGON = [
["image Docker",/\bimages? docker\b/i,"une recette figée, avec tout ce qu’il faut pour lancer le programme"],
["conteneur",/\bconteneurs?\b/i,"une boîte qui contient le programme et tout ce dont il a besoin"],
["machine virtuelle",/\b(vm|machines? virtuelles?)\b/i,"un ordinateur complet, simulé dans un autre"],
["hyperviseur",/\bhyperviseurs?\b/i,"le logiciel qui fait tourner plusieurs faux ordinateurs sur un vrai"],
["noyau",/\b(noyaux?|kernel)\b/i,"le cœur du système, qui parle au matériel"],
["registry",/\bregistry\b/i,"l’entrepôt où l’on range les boîtes prêtes"],
["volume",/\bvolumes?\b/i,"un rangement à part, qui survit au programme"],
["layer",/\blayers?\b/i,"une couche de l’image, comme dans une lasagne"],
["cache",/\bcache\b/i,"du travail déjà fait, gardé pour ne pas le refaire"],
["Dockerfile",/\bdockerfile\b/i,"la recette écrite, étape par étape"],
["YAML",/\byaml\b/i,"un fichier texte bien rangé, pour décrire des réglages"],
["dépôt",/\b(dépôts?|repository|repo)\b/i,"le dossier du projet, avec toute son histoire"],
["commit",/\bcommits?\b/i,"une étape enregistrée, avec qui et pourquoi"],
["branche",/\bbranches?\b/i,"une page à part pour essayer sans gêner les autres"],
["merge request",/\b(merge requests?|mr)\b/i,"une demande de relecture avant d’ajouter son travail"],
["tag",/\btags?\b/i,"une étiquette posée sur une version précise"],
["CI",/\bci\b/i,"des vérifications automatiques à chaque changement"],
["pipeline",/\bpipelines?\b/i,"une chaîne d’étapes automatiques : vérifier, construire, livrer"],
["job",/\bjobs?\b/i,"une tâche de cette chaîne"],
["runner",/\brunners?\b/i,"la machine qui fait vraiment le travail"],
["artifact",/\bartifacts?\b/i,"un résultat gardé pour l’étape suivante"],
["mock",/\bmocks?\b/i,"une doublure, qui répond ce qu’on lui a dit de répondre"],
["API",/\bapi\b/i,"le guichet par lequel deux programmes se parlent"],
["frontend",/\bfront-?end\b/i,"la partie que l’utilisateur voit"],
["backend",/\bback-?end\b/i,"la partie cachée, qui fait le travail"],
["production",/\bproduction\b/i,"la version utilisée par les vrais clients"],
["déploiement",/\b(déploiements?|deployments?|déployer)\b/i,"mettre une nouvelle version à disposition des utilisateurs"],
["cluster",/\bclusters?\b/i,"un groupe de machines qui travaillent comme une seule"],
["nœud",/\b(nœuds?|noeuds?|nodes?)\b/i,"une des machines du groupe"],
["Pod",/\bpods?\b/i,"la plus petite unité de Kubernetes : un programme qui tourne"],
["orchestrer",/\borchestr\w*/i,"organiser qui travaille, où et quand"],
["token",/\b(tokens?|jetons?)\b/i,"une clé temporaire qui donne un accès limité"]
];
if (typeof module !== "undefined") module.exports = { DATA, JARGON };
