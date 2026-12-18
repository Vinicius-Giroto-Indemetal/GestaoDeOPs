create table ops (
    id                     bigint   not null auto_increment primary key,
    num_op                 bigint   not null,
    liberada_para_producao boolean  not null default false,
    ativa                  boolean  not null default true,
    created_at             datetime not null default current_timestamp,
    constraint uk_ops_num_op unique (num_op)
);
