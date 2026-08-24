{{/* Common labels */}}
{{- define "microservices-platform.labels" -}}
app.kubernetes.io/part-of: microservices-platform
app.kubernetes.io/managed-by: {{ .Release.Service }}
{{- end -}}

{{/* Full image name for a given service key */}}
{{- define "microservices-platform.image" -}}
{{- $root := .root -}}
{{- printf "%s/%s:%s" $root.Values.image.registry .name $root.Values.image.tag -}}
{{- end -}}
