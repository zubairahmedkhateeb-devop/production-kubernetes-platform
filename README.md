# Production Kubernetes Microservices Platform

A free, fully local, production-grade cloud-native platform demonstrating real-world
Kubernetes deployment patterns: microservices, service discovery, ingress routing,
horizontal autoscaling, persistent storage, secrets/config management, CI/CD, and
observability with Prometheus + Grafana.

Built and run entirely on **Windows** with **Docker Desktop Kubernetes** (or
Minikube/Kind), **kubectl**, and **Helm** — no paid cloud account required.

---

## Table of Contents

- [Architecture](#architecture)
- [Tech Stack](#tech-stack)
- [Folder Structure](#folder-structure)
- [Prerequisites](#prerequisites)
- [Quick Start (Docker Compose)](#quick-start-docker-compose)
- [Deployment Guide (Kubernetes)](#deployment-guide-kubernetes)
- [Deployment Guide (Helm)](#deployment-guide-helm)
- [Useful kubectl Commands](#useful-kubectl-commands)
- [Useful Helm Commands](#useful-helm-commands)
- [API Documentation](#api-documentation)
- [Monitoring](#monitoring)
- [CI/CD Pipeline](#cicd-pipeline)
- [Screenshots](#screenshots)
- [Learning Outcomes](#learning-outcomes)
- [Interview Questions & Answers](#interview-questions--answers)
- [Production Improvements](#production-improvements-roadmap)

---

## Architecture

### System Architecture

```mermaid
flowchart TB
    Client[Client / Browser / Postman]

    subgraph Cluster["Kubernetes Cluster (Docker Desktop / Minikube / Kind)"]
        Ingress["NGINX Ingress Controller<br/>platform.local"]

        subgraph NS["Namespace: microservices-platform"]
            US["User Service<br/>Node.js + Express<br/>Port 3001"]
            PS["Product Service<br/>Node.js + Express<br/>Port 3002"]
            OS["Order Service<br/>Node.js + Express<br/>Port 3003"]

            CM["ConfigMap<br/>platform-config"]
            SEC["Secret<br/>platform-secrets"]

            PV1[("PVC<br/>user-service-logs")]
            PV2[("PVC<br/>product-service-logs")]
            PV3[("PVC<br/>order-service-logs")]

            Prom["Prometheus<br/>Port 9090"]
            Graf["Grafana<br/>Port 3000"]
        end
    end

    Client --> Ingress
    Ingress -->|/api/users| US
    Ingress -->|/api/products| PS
    Ingress -->|/api/orders| OS
    Ingress -->|/grafana| Graf

    OS -->|HTTP: get user| US
    OS -->|HTTP: get product / reserve stock| PS

    US --> CM
    PS --> CM
    OS --> CM
    US --> SEC
    PS --> SEC
    OS --> SEC

    US --> PV1
    PS --> PV2
    OS --> PV3

    Prom -->|scrapes /metrics| US
    Prom -->|scrapes /metrics| PS
    Prom -->|scrapes /metrics| OS
    Graf -->|queries| Prom
```

### Request Flow: Creating an Order

```mermaid
sequenceDiagram
    participant C as Client
    participant I as Ingress
    participant O as Order Service
    participant U as User Service
    participant P as Product Service

    C->>I: POST /api/orders {userId, productId, qty}
    I->>O: Route to order-service
    O->>U: GET /users/:userId
    U-->>O: 200 User found
    O->>P: GET /products/:productId
    P-->>O: 200 Product found
    O->>P: POST /products/:id/reserve {qty}
    P-->>O: 200 Stock reserved
    O-->>C: 201 Order created
```

### Kubernetes Object Model

```mermaid
graph LR
    Deploy["Deployment"] --> RS["ReplicaSet"] --> Pod1["Pod"] & Pod2["Pod"]
    Deploy --> HPA["HorizontalPodAutoscaler"]
    Svc["Service (ClusterIP)"] --> Pod1 & Pod2
    Ing["Ingress"] --> Svc
    CM2["ConfigMap"] -.env vars.-> Pod1 & Pod2
    Secret2["Secret"] -.env vars.-> Pod1 & Pod2
    PVC["PersistentVolumeClaim"] --> PV["PersistentVolume"]
    PVC -.mounted volume.-> Pod1 & Pod2
```

---

## Tech Stack

| Layer | Technology |
|---|---|
| Runtime | Node.js 20, Express.js |
| API Docs | Swagger (OpenAPI 3.0) via swagger-jsdoc / swagger-ui-express |
| Validation | Joi |
| Logging | Winston (structured JSON logs) |
| Metrics | prom-client (custom + default Node.js metrics) |
| Containerization | Docker (multi-stage builds, non-root users) |
| Local Orchestration | Docker Compose |
| Orchestration | Kubernetes (Docker Desktop / Minikube / Kind) |
| Package Manager | Helm 3 |
| Ingress | NGINX Ingress Controller |
| CI/CD | GitHub Actions |
| Monitoring | Prometheus + Grafana |
| Testing | Jest + Supertest |
| Linting | ESLint |

---

## Folder Structure

```
k8s-microservices-platform/
├── services/
│   ├── user-service/
│   │   ├── src/
│   │   │   ├── config/          # logger, metrics, swagger
│   │   │   ├── middleware/       # validation, error handling
│   │   │   ├── models/           # in-memory data model
│   │   │   ├── routes/           # REST endpoints
│   │   │   └── index.js          # app entrypoint
│   │   ├── tests/                # Jest + Supertest
│   │   ├── Dockerfile
│   │   ├── .eslintrc.json
│   │   └── package.json
│   ├── product-service/          # same structure
│   └── order-service/            # same structure + service client for inter-service calls
│
├── k8s/                          # Raw Kubernetes manifests (kubectl apply -f)
│   ├── namespace/
│   ├── configmaps/
│   ├── secrets/
│   ├── storage/                  # PersistentVolumes + PersistentVolumeClaims
│   ├── user-service/              # Deployment + Service
│   ├── product-service/
│   ├── order-service/
│   ├── hpa/                       # HorizontalPodAutoscalers
│   └── ingress/
│
├── helm/
│   └── microservices-platform/
│       ├── Chart.yaml
│       ├── values.yaml
│       └── templates/            # templated Deployments, Services, HPA, Ingress, monitoring
│
├── monitoring/
│   ├── prometheus/                # prometheus.yml + k8s manifests
│   └── grafana/                   # dashboards + provisioning + k8s manifests
│
├── .github/workflows/ci.yaml      # Lint, test, build, validate, package
├── docker-compose.yml
├── docs/                          # career/portfolio materials
└── README.md
```

---

## Prerequisites

All 100% free:

- [VS Code](https://code.visualstudio.com/)
- [Docker Desktop](https://www.docker.com/products/docker-desktop/) with Kubernetes enabled (or [Minikube](https://minikube.sigs.k8s.io/) / [Kind](https://kind.sigs.k8s.io/))
- [kubectl](https://kubernetes.io/docs/tasks/tools/)
- [Helm 3](https://helm.sh/docs/intro/install/)
- [Node.js 20+](https://nodejs.org/) (only needed for local dev outside Docker)
- A free [GitHub](https://github.com/) account for CI/CD

---

## Quick Start (Docker Compose)

The fastest way to run everything locally without Kubernetes:

```bash
git clone https://github.com/<your-username>/k8s-microservices-platform.git
cd k8s-microservices-platform
docker compose up --build
```

| Service | URL |
|---|---|
| User Service | http://localhost:3001/api-docs |
| Product Service | http://localhost:3002/api-docs |
| Order Service | http://localhost:3003/api-docs |
| Prometheus | http://localhost:9090 |
| Grafana | http://localhost:3000 (admin/admin) |

---

## Deployment Guide (Kubernetes)

### 1. Enable Kubernetes in Docker Desktop
Docker Desktop → Settings → Kubernetes → check **Enable Kubernetes** → Apply & Restart.

### 2. Install the NGINX Ingress Controller
```bash
kubectl apply -f https://raw.githubusercontent.com/kubernetes/ingress-nginx/controller-v1.11.1/deploy/static/provider/cloud/deploy.yaml
```

### 3. Build the Docker images locally
```bash
docker build -t microservices-platform/user-service:latest ./services/user-service
docker build -t microservices-platform/product-service:latest ./services/product-service
docker build -t microservices-platform/order-service:latest ./services/order-service
```

> Docker Desktop Kubernetes shares its image cache with the local Docker daemon,
> so these images are immediately available to the cluster — no registry needed.

### 4. Apply the manifests in order
```bash
kubectl apply -f k8s/namespace/
kubectl apply -f k8s/configmaps/
kubectl apply -f k8s/secrets/
kubectl apply -f k8s/storage/
kubectl apply -f k8s/user-service/
kubectl apply -f k8s/product-service/
kubectl apply -f k8s/order-service/
kubectl apply -f k8s/hpa/
kubectl apply -f k8s/ingress/
kubectl apply -f monitoring/prometheus/k8s-prometheus.yaml
kubectl apply -f monitoring/grafana/k8s-grafana.yaml
```

### 5. Map the ingress host locally
Add to `C:\Windows\System32\drivers\etc\hosts` (as Administrator):
```
127.0.0.1 platform.local
```

### 6. Access the platform
```
http://platform.local/api/users
http://platform.local/api/products
http://platform.local/api/orders
http://platform.local/grafana
```

---

## Deployment Guide (Helm)

Helm packages the entire platform (namespace, config, secrets, 3 services,
HPAs, PVCs, ingress, Prometheus, Grafana) into a single, versioned, configurable
release.

```bash
# Build images first (same as step 3 above)

# Install
helm install platform ./helm/microservices-platform

# Upgrade after changes
helm upgrade platform ./helm/microservices-platform

# Override any value at install time
helm upgrade platform ./helm/microservices-platform \
  --set services.product.autoscaling.maxReplicas=10

# Uninstall everything
helm uninstall platform
```

---

## Useful kubectl Commands

```bash
# Cluster / namespace overview
kubectl get all -n microservices-platform

# Watch pods come up
kubectl get pods -n microservices-platform -w

# Describe a pod (events, probe failures, resource issues)
kubectl describe pod <pod-name> -n microservices-platform

# Tail logs
kubectl logs -f deployment/order-service -n microservices-platform

# Exec into a running pod
kubectl exec -it <pod-name> -n microservices-platform -- sh

# Check HPA status live
kubectl get hpa -n microservices-platform -w

# Manually scale a deployment
kubectl scale deployment/product-service --replicas=4 -n microservices-platform

# Port-forward a service to your machine
kubectl port-forward svc/grafana 3000:3000 -n microservices-platform

# Simulate load to trigger the HPA (from inside the cluster)
kubectl run -i --tty load-test --rm --image=busybox --restart=Never -- \
  /bin/sh -c "while true; do wget -q -O- http://product-service:3002/; done"

# Delete everything
kubectl delete namespace microservices-platform
```

---

## Useful Helm Commands

```bash
helm lint ./helm/microservices-platform          # Validate chart syntax
helm template platform ./helm/microservices-platform | less   # Render manifests without applying
helm install platform ./helm/microservices-platform --dry-run --debug
helm list                                        # List releases
helm status platform                             # Release status
helm get values platform                         # Show applied values
helm rollback platform 1                         # Roll back to a previous revision
helm package ./helm/microservices-platform        # Produce a .tgz for distribution
```

---

## API Documentation

Each service ships its own live Swagger UI:

| Service | Local URL | Via Ingress |
|---|---|---|
| User Service | `http://localhost:3001/api-docs` | `http://platform.local/api/users` |
| Product Service | `http://localhost:3002/api-docs` | `http://platform.local/api/products` |
| Order Service | `http://localhost:3003/api-docs` | `http://platform.local/api/orders` |

Every service also exposes:
- `GET /health` — general health snapshot
- `GET /health/live` — liveness probe target
- `GET /health/ready` — readiness probe target
- `GET /metrics` — Prometheus metrics (request counts, latency histograms, default Node.js process metrics)

---

## Monitoring

- **Prometheus** scrapes `/metrics` on all three services every 15 seconds.
- **Grafana** ships pre-provisioned with the Prometheus datasource and a
  **Platform Overview** dashboard (`monitoring/grafana/dashboards/platform-overview.json`)
  showing:
  - HTTP requests/sec per service
  - P95 latency per service
  - 5xx error rate per service
  - Process memory usage per service

Access Grafana at `http://localhost:3000` (Docker Compose) or
`http://platform.local/grafana` (Kubernetes), login `admin` / `admin`.

---

## CI/CD Pipeline

`.github/workflows/ci.yaml` runs on every push/PR to `main`/`develop`:

1. **Lint & Test** — `npm ci`, `eslint`, `jest` for all 3 services in parallel (matrix build)
2. **Docker Build** — builds each service's image using Buildx with layer caching
3. **Validate Kubernetes YAML** — `kubeconform` validates every manifest in `k8s/` against the Kubernetes API schema
4. **Package Helm Chart** — `helm lint`, `helm template` (dry-run render), `helm package`, and uploads the `.tgz` as a build artifact
5. **CI Success gate** — a final job that only succeeds if all of the above pass, used as the required check for branch protection

---

## Screenshots

> Add your own screenshots here after running the platform locally:

- `docs/screenshots/pods-running.png` — `kubectl get pods -n microservices-platform`
- `docs/screenshots/hpa-scaling.png` — `kubectl get hpa -w` during a load test
- `docs/screenshots/swagger-ui.png` — Swagger UI for one of the services
- `docs/screenshots/grafana-dashboard.png` — the Platform Overview Grafana dashboard
- `docs/screenshots/github-actions.png` — a green CI/CD pipeline run

---

## Learning Outcomes

By building this project, you demonstrate hands-on experience with:

- Designing and containerizing multiple independent Node.js/Express microservices
- Implementing health checks (liveness vs. readiness) the way Kubernetes expects
- Writing production Dockerfiles (multi-stage builds, non-root users, healthchecks)
- Kubernetes core objects: Namespace, Deployment, Service, Ingress, HPA, ConfigMap, Secret, PV/PVC
- Configuring resource requests/limits and understanding their effect on scheduling and autoscaling
- Building a real Helm chart with templating, values overrides, and conditional resources
- Setting up CI/CD with GitHub Actions: lint → test → build → validate → package
- Implementing observability: custom Prometheus metrics, dashboarding in Grafana
- Structuring inter-service communication (order-service calling user-service and product-service over HTTP inside the cluster)
- Working entirely within free, local tooling — a mindset directly transferable to real cloud environments (AWS EKS, Azure AKS, GCP GKE)

---

## Interview Questions & Answers

**Q1. Why did you use three separate services instead of one monolithic app?**
A: To demonstrate microservices patterns — independent deployability, isolated
scaling (product-service needs more replicas than user-service under load),
independent failure domains, and service-to-service communication over the
network rather than in-process function calls, which is what real distributed
systems require.

**Q2. What's the difference between liveness and readiness probes, and why do you have both?**
A: Liveness probes tell Kubernetes whether the container is alive; if it fails
repeatedly, the kubelet restarts the container. Readiness probes tell
Kubernetes whether the pod is ready to receive traffic; if it fails, the pod
is removed from the Service's endpoints but not restarted. I separated
`/health/live` and `/health/ready` so a temporarily slow dependency doesn't
cause an unnecessary restart — it just removes the pod from load balancing
until it recovers.

**Q3. How does the HorizontalPodAutoscaler work here, and what does it scale on?**
A: The HPA watches average CPU and memory utilization across all pods in a
Deployment (via the metrics-server) and adjusts replica count to keep
utilization near the target (70% CPU / 80% memory in this project). I set
different min/max replicas per service based on expected load — product-service
has the highest ceiling since browsing/catalog traffic is typically the
heaviest.

**Q4. Why use ConfigMaps and Secrets instead of hardcoding configuration?**
A: ConfigMaps and Secrets decouple configuration from the container image, so
the same image can be promoted across dev/staging/prod with different config
injected at deploy time. Secrets specifically get base64-encoded storage and
tighter RBAC controls, and can be mounted as files or env vars without ever
being baked into the image.

**Q5. Why does order-service call user-service and product-service over HTTP instead of sharing a database?**
A: Each microservice owns its own data and exposes it only through its API —
this is the "database per service" pattern. It keeps services independently
deployable and avoids tight coupling at the schema level, at the cost of
needing resilient inter-service communication (which is why I added timeouts
and explicit error handling for those calls).

**Q6. What would break if you removed the readiness probe?**
A: Kubernetes would start routing traffic to a pod as soon as its container
process starts, even if the app hasn't finished initializing (e.g., still
loading config or warming up). That causes failed requests during rollouts
and scale-up events.

**Q7. Why use a Helm chart on top of raw manifests?**
A: Raw manifests work but duplicate the same fields across environments.
Helm's `values.yaml` centralizes environment-specific config (replica counts,
resource limits, ingress host) so `helm upgrade --set` can adjust one release
without hand-editing YAML, and `helm rollback` gives me an audit trail and an
undo button that plain `kubectl apply` doesn't.

**Q8. How would you scale this to a real cloud provider?**
A: Swap `hostPath` PersistentVolumes for a cloud StorageClass (EBS/Azure
Disk/GCP PD) for dynamic provisioning, push images to a real registry (ECR/
ACR/GCR) instead of the local Docker cache, replace the in-memory data stores
with a managed database (RDS/Cosmos DB/Cloud SQL), and add a real DNS name and
TLS certificate (cert-manager + Let's Encrypt) in front of the Ingress.

**Q9. How do you handle secrets securely in a real production setting?**
A: I would never commit real secret values to Git. In production I'd use
Sealed Secrets, SOPS, or a cloud secret manager (AWS Secrets Manager, Azure
Key Vault) integrated via an operator like External Secrets, so the Secret
objects in the cluster are populated at deploy time rather than stored in
version control.

**Q10. Why expose Prometheus metrics from each service instead of relying only on infrastructure metrics?**
A: Infrastructure metrics (CPU/memory) tell you if a pod is under load, but
application metrics (request rate, latency percentiles, error rate) tell you
if the service is actually healthy from the user's perspective. Combining
both is what lets you build meaningful SLOs and alerts instead of just
guessing from resource usage.

---

## Production Improvements (Roadmap)

If this were going into a real production environment, the next steps would be:

- [ ] Replace in-memory data stores with PostgreSQL/MongoDB (one database per service)
- [ ] Add a message broker (Kafka/RabbitMQ) for async, event-driven communication instead of synchronous HTTP calls between services
- [ ] Add mutual TLS between services via a service mesh (Istio/Linkerd)
- [ ] Add centralized log aggregation (ELK/EFK stack or Loki + Grafana)
- [ ] Add distributed tracing (OpenTelemetry + Jaeger/Tempo) to trace a request across all three services
- [ ] Add NetworkPolicies to restrict which pods can talk to which
- [ ] Add PodDisruptionBudgets for safer node maintenance/rolling upgrades
- [ ] Replace demo Secrets with a real secret manager + External Secrets Operator
- [ ] Add automated image vulnerability scanning (Trivy) to the CI pipeline
- [ ] Add cert-manager + a real TLS certificate for HTTPS on the Ingress
- [ ] Add a proper API Gateway layer with rate limiting and authentication (JWT/OAuth2)
- [ ] Move CI/CD to also deploy automatically to a staging cluster on merge to `main` (GitOps via ArgoCD/Flux)

---

## License

MIT — see [LICENSE](./LICENSE).
